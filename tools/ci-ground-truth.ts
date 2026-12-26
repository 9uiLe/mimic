import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import ts from "typescript";
import {
  CI_TASK_NAMES,
  CI_TASKS,
  type CiTaskName,
  SHARED_ARTIFACTS,
  type SharedArtifact,
} from "./ci-manifest";
import { ROOT } from "./paths";

const WRITE_CALLEES = new Set([
  "writeFile",
  "writeFileSync",
  "appendFile",
  "appendFileSync",
  "mkdir",
  "mkdirSync",
  "rm",
  "rmSync",
  "unlink",
  "unlinkSync",
  "Bun.write",
]);

const SHARED_PATH_MARKERS = [
  "site/src/styles",
  "site/.astro",
  "site/dist",
  "tokens.css",
  "crap.css",
];

type PackageJson = { scripts?: Record<string, string> };

export type ExpandedCommand =
  | { kind: "tool"; file: string }
  | { kind: "astro-build" }
  | { kind: "astro-check" }
  | { kind: "test" }
  | { kind: "other"; argv: readonly string[] };

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export async function readVerifyRun(root = ROOT): Promise<string> {
  const workflow = Bun.YAML.parse(await readFile(join(root, ".github/workflows/ci.yml"), "utf8"));
  const jobs = asRecord(asRecord(workflow)?.jobs);
  const check = asRecord(jobs?.check);
  const steps = Array.isArray(check?.steps) ? check.steps : [];
  const verify = steps.map((step) => asRecord(step)).find((step) => step?.name === "Verify");
  if (!verify || typeof verify.run !== "string") {
    throw new Error("check.Verify step is missing a run command");
  }
  return verify.run;
}

export async function loadPackageScripts(root = ROOT): Promise<Record<string, string>> {
  const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8")) as PackageJson;
  return pkg.scripts ?? {};
}

function tokenize(command: string): string[] {
  const tokens: string[] = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  for (const match of command.matchAll(pattern)) {
    tokens.push(match[1] ?? match[2] ?? match[3] ?? "");
  }
  return tokens.filter(Boolean);
}

function classify(argv: readonly string[]): ExpandedCommand {
  const joined = argv.join(" ");
  if (argv.includes("astro") && argv.includes("build")) return { kind: "astro-build" };
  if (argv.includes("astro") && argv.includes("check")) return { kind: "astro-check" };
  if (argv[0] === "bun" && argv[1] === "test") return { kind: "test" };
  const tool = argv.find((part) => part.startsWith("tools/") && part.endsWith(".ts"));
  if (tool) return { kind: "tool", file: tool };
  return { kind: "other", argv: argv.length ? argv : [joined] };
}

export function expandPackageScript(
  name: string,
  scripts: Record<string, string>,
  seen = new Set<string>(),
): ExpandedCommand[] {
  if (seen.has(name)) throw new Error(`package.json script cycle at ${name}`);
  const script = scripts[name];
  if (!script) throw new Error(`Unknown package.json script: ${name}`);
  const nextSeen = new Set(seen);
  nextSeen.add(name);
  const expanded: ExpandedCommand[] = [];
  for (const part of script
    .split("&&")
    .map((item) => item.trim())
    .filter(Boolean)) {
    const argv = tokenize(part);
    if (argv[0] === "bun" && argv[1] === "run" && argv[2]) {
      expanded.push(...expandPackageScript(argv[2], scripts, nextSeen));
      continue;
    }
    expanded.push(classify(argv));
  }
  return expanded;
}

export function expandTaskCommand(
  cmd: readonly string[],
  scripts: Record<string, string>,
): ExpandedCommand[] {
  if (cmd[0] === "bun" && cmd[1] === "run" && cmd[2]) {
    return expandPackageScript(cmd[2], scripts);
  }
  return [classify(cmd)];
}

function calleeName(node: ts.CallExpression): string {
  const expr = node.expression;
  if (ts.isIdentifier(expr)) return expr.text;
  if (ts.isPropertyAccessExpression(expr)) {
    if (
      ts.isIdentifier(expr.expression) &&
      expr.expression.text === "Bun" &&
      expr.name.text === "write"
    ) {
      return "Bun.write";
    }
    return expr.name.text;
  }
  return "";
}

function resolveExpr(node: ts.Expression, bindings: Map<string, string>): string | null {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isIdentifier(node)) {
    if (node.text === "ROOT" || node.text === "root") return "";
    if (node.text === "DIST") return "site/dist";
    if (node.text === "SITE") return "site";
    return bindings.get(node.text) ?? null;
  }
  if (ts.isCallExpression(node)) {
    const name = calleeName(node);
    if (name === "join") {
      const parts = node.arguments
        .map((arg) => resolveExpr(arg, bindings))
        .filter((part): part is string => part !== null && part !== "");
      return parts.join("/").replace(/\/+/g, "/");
    }
    if (name === "dirname") {
      const inner = node.arguments[0] ? resolveExpr(node.arguments[0], bindings) : null;
      if (inner === null) return null;
      const index = inner.lastIndexOf("/");
      return index === -1 ? "." : inner.slice(0, index);
    }
  }
  return null;
}

function collectBindings(source: ts.SourceFile): Map<string, string> {
  const bindings = new Map<string, string>();
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const resolved = resolveExpr(node.initializer, bindings);
      if (resolved !== null) bindings.set(node.name.text, resolved);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return bindings;
}

export type WriteHit = { file: string; callee: string; target: string | null; text: string };

export function extractWrites(file: string, sourceText: string): WriteHit[] {
  const source = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true);
  const bindings = collectBindings(source);
  const hits: WriteHit[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = calleeName(node);
      if (WRITE_CALLEES.has(callee)) {
        const arg = node.arguments[0];
        hits.push({
          file,
          callee,
          target: arg ? resolveExpr(arg, bindings) : null,
          text: arg ? arg.getText(source) : "",
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return hits;
}

export function artifactForPath(path: string): SharedArtifact | null {
  const normalized = path.replace(/\\/g, "/");
  if (normalized.endsWith("tokens.css") || normalized.includes("tokens.css")) return "tokens.css";
  if (normalized.endsWith("crap.css") || normalized.includes("crap.css")) return "crap.css";
  if (normalized.includes("site/.astro") || normalized.endsWith(".astro")) return "site/.astro";
  if (normalized.includes("site/dist")) return "site/dist";
  return null;
}

export function writesFromHits(hits: readonly WriteHit[]): SharedArtifact[] {
  const artifacts = new Set<SharedArtifact>();
  for (const hit of hits) {
    if (hit.callee === "mkdir" || hit.callee === "mkdirSync") continue;
    const artifact = hit.target ? artifactForPath(hit.target) : artifactForPath(hit.text);
    if (artifact) artifacts.add(artifact);
  }
  return SHARED_ARTIFACTS.filter((artifact) => artifacts.has(artifact));
}

export async function detectedWritesForTask(
  name: CiTaskName,
  scripts: Record<string, string>,
  root = ROOT,
): Promise<SharedArtifact[]> {
  const expanded = expandTaskCommand(CI_TASKS[name].cmd, scripts);
  const artifacts = new Set<SharedArtifact>();
  for (const command of expanded) {
    if (command.kind === "astro-build") {
      artifacts.add("site/.astro");
      artifacts.add("site/dist");
    } else if (command.kind === "astro-check") {
      artifacts.add("site/.astro");
    } else if (command.kind === "tool") {
      const source = await readFile(join(root, command.file), "utf8");
      for (const artifact of writesFromHits(extractWrites(command.file, source))) {
        artifacts.add(artifact);
      }
    }
  }
  return SHARED_ARTIFACTS.filter((artifact) => artifacts.has(artifact));
}

export async function reconcileDeclaredWrites(root = ROOT): Promise<string[]> {
  const scripts = await loadPackageScripts(root);
  const issues: string[] = [];
  for (const name of CI_TASK_NAMES) {
    const detected = await detectedWritesForTask(name, scripts, root);
    const declared = [...CI_TASKS[name].writes];
    if (detected.join(",") !== declared.join(",")) {
      issues.push(
        `${name}: declared writes [${declared.join(", ")}] != detected writes [${detected.join(", ")}]`,
      );
    }
  }
  const build = expandTaskCommand(CI_TASKS["build-site"].cmd, scripts);
  if (
    build.some((command) => command.kind === "tool" && command.file.includes("generate-tokens"))
  ) {
    issues.push("build:site unexpectedly expands to token generation");
  }
  if (scripts["build:site"]?.includes("tokens")) {
    issues.push("package.json build:site must not invoke tokens");
  }
  return issues;
}

async function listTestFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listTestFiles(path)));
    else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) files.push(path);
  }
  return files.sort();
}

function importedNames(source: ts.SourceFile): string[] {
  const names: string[] = [];
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause) continue;
    const bindings = statement.importClause.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) names.push(element.name.text);
    }
  }
  return names;
}

export async function findTestWriteViolations(root = ROOT): Promise<string[]> {
  const issues: string[] = [];
  for (const file of await listTestFiles(join(root, "tests"))) {
    const sourceText = await readFile(file, "utf8");
    const source = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true);
    const rel = relative(root, file);
    for (const name of importedNames(source)) {
      if (name === "writeTokens" || name === "writeLayout") {
        issues.push(`${rel} imports ${name}`);
      }
    }
    for (const hit of extractWrites(rel, sourceText)) {
      const haystack = `${hit.target ?? ""} ${hit.text}`;
      if (SHARED_PATH_MARKERS.some((marker) => haystack.includes(marker))) {
        issues.push(`${rel} writes shared path via ${hit.callee}: ${hit.target ?? hit.text}`);
      }
    }
  }
  return issues;
}
