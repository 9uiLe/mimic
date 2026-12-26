import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { z } from "zod";
import {
  CI_TASK_NAMES,
  CI_TASKS,
  type CiTaskName,
  SHARED_ARTIFACTS,
  type SharedArtifact,
} from "./ci-manifest";
import { ROOT } from "./paths";

const FS_WRITE_APIS = new Set([
  "writeFile",
  "writeFileSync",
  "appendFile",
  "appendFileSync",
  "rename",
  "renameSync",
  "copyFile",
  "copyFileSync",
  "cp",
  "cpSync",
  "createWriteStream",
  "rm",
  "rmSync",
  "unlink",
  "unlinkSync",
  "mkdir",
  "mkdirSync",
]);

const DEST_ARG_APIS = new Set(["rename", "renameSync", "copyFile", "copyFileSync", "cp", "cpSync"]);

const FORBIDDEN_TEST_WRITERS = new Set(["writeTokens", "writeLayout"]);

const FS_MODULES = new Set(["fs", "node:fs", "fs/promises", "node:fs/promises"]);

const SHARED_PATH_MARKERS = [
  "site/src/styles",
  "site/.astro",
  "site/dist",
  "tokens.css",
  "crap.css",
];

export const PackageJsonSchema = z.object({
  scripts: z.record(z.string(), z.string()).optional(),
});

export type ExpandedCommand =
  | { kind: "tool"; file: string }
  | { kind: "astro-build" }
  | { kind: "astro-check"; writesDotAstro: boolean }
  | { kind: "test" }
  | { kind: "install" }
  | { kind: "tsc" }
  | { kind: "biome" };

export type WriteHit = { file: string; callee: string; target: string | null; text: string };

type Analyzer = {
  program: ts.Program;
  checker: ts.TypeChecker;
  root: string;
  calleeCache: WeakMap<ts.CallExpression, ResolvedCallee | null>;
  moduleWriteCache: Map<string, WriteHit[]>;
};

let cachedAnalyzer: Analyzer | undefined;
let cachedAnalyzerPromise: Promise<Analyzer> | null = null;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function continueOnErrorRejected(value: unknown): boolean {
  return value !== undefined && value !== false;
}

export function validateWorkflow(workflow: unknown): string[] {
  const issues: string[] = [];
  const root = asRecord(workflow);
  const jobs = asRecord(root?.jobs);
  if (!jobs) return ["workflow is missing jobs"];
  const jobNames = Object.keys(jobs).sort();
  if (jobNames.join(",") !== "browser-gate,check,deploy") {
    issues.push(
      `workflow jobs must be browser-gate, check, and deploy, found [${jobNames.join(", ")}]`,
    );
  }
  const check = asRecord(jobs.check);
  const browserGate = asRecord(jobs["browser-gate"]);
  const deploy = asRecord(jobs.deploy);
  if (!check) issues.push("workflow is missing the check job");
  if (!browserGate) issues.push("workflow is missing the browser-gate job");
  if (!deploy) issues.push("workflow is missing the deploy job");
  for (const [name, job] of [
    ["check", check],
    ["browser-gate", browserGate],
    ["deploy", deploy],
  ] as const) {
    if (job && continueOnErrorRejected(job["continue-on-error"])) {
      issues.push(`${name} job sets continue-on-error`);
    }
    const jobSteps = Array.isArray(job?.steps) ? job.steps : [];
    for (const step of jobSteps.map((item) => asRecord(item))) {
      if (step && continueOnErrorRejected(step["continue-on-error"])) {
        issues.push(
          `${name} step ${String(step.name ?? step.uses ?? step.run)} sets continue-on-error`,
        );
      }
    }
  }
  const steps = Array.isArray(check?.steps) ? check.steps : [];
  const runSteps = steps
    .map((step) => asRecord(step))
    .filter(
      (step): step is Record<string, unknown> => step !== null && typeof step.run === "string",
    );
  if (runSteps.length !== 1) {
    issues.push(`check job must have exactly one run step, found ${runSteps.length}`);
  }
  if (runSteps.some((step) => String(step.run).includes("design:gate"))) {
    issues.push("check job must not run design:gate");
  }
  const verify = steps.map((step) => asRecord(step)).find((step) => step?.name === "Verify");
  if (!verify || typeof verify.run !== "string") {
    issues.push("check.Verify step is missing a run command");
  } else if (verify.run.trim() !== "bun tools/ci-verify.ts") {
    issues.push(`check.Verify run must be bun tools/ci-verify.ts, found ${verify.run.trim()}`);
  }
  const browserIf = typeof browserGate?.if === "string" ? browserGate.if : "";
  if (!browserIf.includes("refs/heads/main")) {
    issues.push("browser-gate must run on main");
  }
  const browserSteps = Array.isArray(browserGate?.steps) ? browserGate.steps : [];
  const browserRuns = browserSteps
    .map((step) => asRecord(step))
    .filter(
      (step): step is Record<string, unknown> => step !== null && typeof step.run === "string",
    );
  if (!browserRuns.some((step) => String(step.run).includes("design:gate"))) {
    issues.push("browser-gate must run design:gate");
  }
  const deployNeeds = deploy?.needs;
  const needs = Array.isArray(deployNeeds)
    ? deployNeeds.map(String)
    : typeof deployNeeds === "string"
      ? [deployNeeds]
      : [];
  if (!needs.includes("check") || !needs.includes("browser-gate")) {
    issues.push("deploy must need both check and browser-gate");
  }
  return issues;
}

export async function readVerifyRun(root = ROOT): Promise<string> {
  const workflow = Bun.YAML.parse(await readFile(join(root, ".github/workflows/ci.yml"), "utf8"));
  const issues = validateWorkflow(workflow);
  if (issues.length) throw new Error(issues.join("\n"));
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
  const pkg = PackageJsonSchema.parse(
    JSON.parse(await readFile(join(root, "package.json"), "utf8")),
  );
  return pkg.scripts ?? {};
}

export function assertSafePackageScript(name: string, script: string): void {
  const stripped = script.replace(/'[^']*'|"[^"]*"/g, "");
  if (stripped.includes("`") || stripped.includes("$(") || stripped.includes("${")) {
    throw new Error(`package.json script ${name} uses command substitution`);
  }
  if (/[;|()]/.test(stripped) || stripped.includes("||")) {
    throw new Error(`package.json script ${name} uses an unmodeled shell operator`);
  }
  if (/(^|[^&])&([^&]|$)/.test(stripped)) {
    throw new Error(`package.json script ${name} uses an unmodeled shell operator`);
  }
  if (/[<>]/.test(stripped)) {
    throw new Error(`package.json script ${name} uses an unmodeled shell redirection`);
  }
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
  if (argv[0] === "bun" && argv[1] === "install") return { kind: "install" };
  if (
    ((argv[0] === "bunx" || argv[0] === "bun") && argv.includes("tsc")) ||
    argv.some(
      (part) => part === "tools/typecheck.ts" || part.endsWith("/tsc") || part.endsWith("/bin/tsc"),
    )
  ) {
    return { kind: "tsc" };
  }
  if ((argv[0] === "bunx" || argv[0] === "bun") && argv.includes("biome")) return { kind: "biome" };
  if (argv.includes("astro") && argv.includes("build")) return { kind: "astro-build" };
  if (argv.includes("astro") && argv.includes("check")) {
    return { kind: "astro-check", writesDotAstro: !argv.includes("--noSync") };
  }
  if (argv[0] === "bun" && argv[1] === "test") return { kind: "test" };
  const tool = argv.find((part) => part.startsWith("tools/") && part.endsWith(".ts"));
  if (tool) return { kind: "tool", file: tool };
  throw new Error(`unclassified command: ${argv.join(" ")}`);
}

export function expandPackageScript(
  name: string,
  scripts: Record<string, string>,
  seen = new Set<string>(),
): ExpandedCommand[] {
  if (seen.has(name)) throw new Error(`package.json script cycle at ${name}`);
  const script = scripts[name];
  if (!script) throw new Error(`Unknown package.json script: ${name}`);
  assertSafePackageScript(name, script);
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

function compilerOptions(): ts.CompilerOptions {
  return {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noLib: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
    allowImportingTsExtensions: true,
  };
}

function isExternalModule(fileName: string): boolean {
  const normalized = fileName.replace(/\\/g, "/");
  return normalized.includes("/node_modules/") || normalized.includes("/typescript/lib/");
}

function createAnalyzerHost(
  options: ts.CompilerOptions,
  virtual: Map<string, string>,
): ts.CompilerHost {
  const host = ts.createCompilerHost(options, true);
  const originalGet = host.getSourceFile.bind(host);
  const originalRead = host.readFile.bind(host);
  const originalExists = host.fileExists.bind(host);
  host.fileExists = (fileName) => virtual.has(fileName) || originalExists(fileName);
  host.readFile = (fileName) => virtual.get(fileName) ?? originalRead(fileName);
  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
    const text = virtual.get(fileName);
    if (text !== undefined) {
      return ts.createSourceFile(fileName, text, languageVersion, true, ts.ScriptKind.TS);
    }
    if (isExternalModule(fileName)) return undefined;
    return originalGet(fileName, languageVersion, onError, shouldCreateNewSourceFile);
  };
  host.resolveModuleNameLiterals = (moduleLiterals, containingFile) =>
    moduleLiterals.map((moduleLiteral) => {
      const resolved = ts.resolveModuleName(
        moduleLiteral.text,
        containingFile,
        options,
        host,
      ).resolvedModule;
      if (!resolved) return { resolvedModule: undefined };
      if (virtual.has(resolved.resolvedFileName)) return { resolvedModule: resolved };
      if (isExternalModule(resolved.resolvedFileName)) return { resolvedModule: undefined };
      return { resolvedModule: resolved };
    });
  return host;
}

function createAnalyzer(
  root: string,
  rootNames: string[],
  virtual = new Map<string, string>(),
): Analyzer {
  const options = compilerOptions();
  const host = createAnalyzerHost(options, virtual);
  const program = ts.createProgram({ rootNames, options, host });
  return {
    program,
    checker: program.getTypeChecker(),
    root,
    calleeCache: new WeakMap(),
    moduleWriteCache: new Map(),
  };
}

async function listTsFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listTsFiles(path)));
    else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) files.push(path);
  }
  return files.sort();
}

export function resetRepoAnalyzerCache(): void {
  cachedAnalyzer = undefined;
  cachedAnalyzerPromise = null;
}

async function createRepoAnalyzer(root: string): Promise<Analyzer> {
  const rootNames = [
    ...(await listTsFiles(join(root, "tests"))),
    join(root, "tools/generate-tokens.ts"),
    join(root, "tools/layout-compiler.ts"),
    join(root, "tools/validate.ts"),
    join(root, "tools/generate-agent.ts"),
  ];
  return createAnalyzer(root, rootNames);
}

export async function repoAnalyzer(root = ROOT): Promise<Analyzer> {
  const resolvedRoot = resolve(root);
  if (resolvedRoot !== resolve(ROOT)) return createRepoAnalyzer(resolvedRoot);
  if (cachedAnalyzer && resolve(cachedAnalyzer.root) === resolvedRoot) return cachedAnalyzer;
  cachedAnalyzerPromise ??= createRepoAnalyzer(resolvedRoot)
    .then((analyzer) => {
      cachedAnalyzer = analyzer;
      return analyzer;
    })
    .catch((err: unknown) => {
      cachedAnalyzerPromise = null;
      throw err;
    });
  return cachedAnalyzerPromise;
}

function sourceFileOf(analyzer: Analyzer, file: string): ts.SourceFile {
  const absolute = resolve(analyzer.root, file);
  const source =
    analyzer.program.getSourceFile(absolute) ??
    analyzer.program.getSourceFile(file) ??
    analyzer.program.getSourceFile(resolve(file));
  if (!source) throw new Error(`analyzer is missing source file ${file}`);
  return source;
}

function unwrapAlias(
  checker: ts.TypeChecker,
  symbol: ts.Symbol | undefined,
): ts.Symbol | undefined {
  if (!symbol) return undefined;
  if (symbol.flags & ts.SymbolFlags.Alias) return checker.getAliasedSymbol(symbol);
  return symbol;
}

function declarationFile(symbol: ts.Symbol | undefined): string {
  return symbol?.declarations?.[0]?.getSourceFile().fileName ?? "";
}

function resolveExpressionSymbol(
  checker: ts.TypeChecker,
  expr: ts.Expression,
  seen = new Set<ts.Symbol>(),
): ts.Symbol | undefined {
  if (ts.isAwaitExpression(expr) || ts.isParenthesizedExpression(expr)) {
    return resolveExpressionSymbol(checker, expr.expression, seen);
  }
  if (ts.isIdentifier(expr)) {
    return resolveValueSymbol(checker, checker.getSymbolAtLocation(expr), seen);
  }
  if (ts.isPropertyAccessExpression(expr)) {
    return unwrapAlias(checker, checker.getSymbolAtLocation(expr.name));
  }
  if (ts.isElementAccessExpression(expr)) {
    const direct = unwrapAlias(checker, checker.getSymbolAtLocation(expr));
    if (direct) return direct;
    const name = elementAccessName(expr);
    if (!name) return undefined;
    const objectSymbol = resolveExpressionSymbol(checker, expr.expression, seen);
    const exported = objectSymbol ? checker.getExportsOfModule(objectSymbol) : [];
    return exported.find((item) => item.getName() === name);
  }
  if (ts.isCallExpression(expr) && expr.expression.kind === ts.SyntaxKind.ImportKeyword) {
    return undefined;
  }
  return unwrapAlias(checker, checker.getSymbolAtLocation(expr));
}

function resolveValueSymbol(
  checker: ts.TypeChecker,
  symbol: ts.Symbol | undefined,
  seen: Set<ts.Symbol>,
): ts.Symbol | undefined {
  if (!symbol || seen.has(symbol)) return unwrapAlias(checker, symbol);
  seen.add(symbol);
  const aliased = unwrapAlias(checker, symbol);
  const declaration =
    aliased?.valueDeclaration ??
    aliased?.declarations?.[0] ??
    symbol.valueDeclaration ??
    symbol.declarations?.[0];
  if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
    return resolveExpressionSymbol(checker, declaration.initializer, seen) ?? aliased;
  }
  if (declaration && ts.isBindingElement(declaration)) {
    const parent = declaration.parent.parent;
    if (ts.isVariableDeclaration(parent) && parent.initializer) {
      return resolveExpressionSymbol(checker, parent.initializer, seen) ?? aliased;
    }
  }
  return symbol;
}

function elementAccessName(expr: ts.ElementAccessExpression): string | null {
  const arg = expr.argumentExpression;
  if (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg)) return arg.text;
  return null;
}

function importModuleSpecifier(symbol: ts.Symbol | undefined): string | null {
  for (const declaration of symbol?.declarations ?? []) {
    let current: ts.Node | undefined = declaration;
    while (current) {
      if (ts.isImportDeclaration(current) && ts.isStringLiteral(current.moduleSpecifier)) {
        return current.moduleSpecifier.text;
      }
      current = current.parent;
    }
  }
  return null;
}

function importedExportName(symbol: ts.Symbol | undefined): string | null {
  for (const declaration of symbol?.declarations ?? []) {
    if (ts.isImportSpecifier(declaration)) {
      return (declaration.propertyName ?? declaration.name).text;
    }
    if (ts.isImportClause(declaration) && declaration.name) return "default";
    if (ts.isNamespaceImport(declaration)) return "*";
  }
  return null;
}

type ResolvedCallee = { name: string; module: string | null; symbol: ts.Symbol | undefined };

const importBindingCache = new WeakMap<
  ts.SourceFile,
  Map<string, { module: string; exported: string }>
>();

function importBindings(source: ts.SourceFile): Map<string, { module: string; exported: string }> {
  const cached = importBindingCache.get(source);
  if (cached) return cached;
  const bindings = new Map<string, { module: string; exported: string }>();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier))
      continue;
    const module = statement.moduleSpecifier.text;
    const clause = statement.importClause;
    if (!clause) continue;
    if (clause.name) bindings.set(clause.name.text, { module, exported: "default" });
    const named = clause.namedBindings;
    if (named && ts.isNamespaceImport(named)) {
      bindings.set(named.name.text, { module, exported: "*" });
    }
    if (named && ts.isNamedImports(named)) {
      for (const element of named.elements) {
        bindings.set(element.name.text, {
          module,
          exported: (element.propertyName ?? element.name).text,
        });
      }
    }
  }
  importBindingCache.set(source, bindings);
  return bindings;
}

function syntacticFsWrite(call: ts.CallExpression): boolean {
  const source = call.getSourceFile();
  const imports = importBindings(source);
  const expr = call.expression;
  const fsExport = (local: string, exported: string) => {
    const binding = imports.get(local);
    return Boolean(binding && FS_MODULES.has(binding.module) && FS_WRITE_APIS.has(exported));
  };
  if (ts.isIdentifier(expr)) {
    if (fsExport(expr.text, imports.get(expr.text)?.exported ?? "")) return true;
    const symbolFree = followLocalInitializer(source, expr.text);
    if (symbolFree) return syntacticFsWriteName(imports, symbolFree);
  }
  if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression)) {
    return (
      fsExport(expr.expression.text, expr.name.text) ||
      (imports.get(expr.expression.text)?.exported === "*" &&
        FS_MODULES.has(imports.get(expr.expression.text)?.module ?? "") &&
        FS_WRITE_APIS.has(expr.name.text))
    );
  }
  if (ts.isElementAccessExpression(expr) && ts.isIdentifier(expr.expression)) {
    const name = elementAccessName(expr);
    return Boolean(
      name &&
        imports.get(expr.expression.text)?.exported === "*" &&
        FS_MODULES.has(imports.get(expr.expression.text)?.module ?? "") &&
        FS_WRITE_APIS.has(name),
    );
  }
  return false;
}

function syntacticFsWriteName(
  imports: Map<string, { module: string; exported: string }>,
  expr: ts.Expression,
): boolean {
  if (ts.isIdentifier(expr)) {
    const binding = imports.get(expr.text);
    return Boolean(
      binding && FS_MODULES.has(binding.module) && FS_WRITE_APIS.has(binding.exported),
    );
  }
  if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression)) {
    const binding = imports.get(expr.expression.text);
    return Boolean(binding && FS_MODULES.has(binding.module) && FS_WRITE_APIS.has(expr.name.text));
  }
  if (ts.isElementAccessExpression(expr) && ts.isIdentifier(expr.expression)) {
    const name = elementAccessName(expr);
    const binding = imports.get(expr.expression.text);
    return Boolean(name && binding && FS_MODULES.has(binding.module) && FS_WRITE_APIS.has(name));
  }
  return false;
}

const localInitializerCache = new WeakMap<ts.SourceFile, Map<string, ts.Expression>>();

function localInitializers(source: ts.SourceFile): Map<string, ts.Expression> {
  const cached = localInitializerCache.get(source);
  if (cached) return cached;
  const initializers = new Map<string, ts.Expression>();
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      !initializers.has(node.name.text)
    ) {
      initializers.set(node.name.text, node.initializer);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  localInitializerCache.set(source, initializers);
  return initializers;
}

function followLocalInitializer(source: ts.SourceFile, name: string): ts.Expression | null {
  return localInitializers(source).get(name) ?? null;
}

function resolveCallee(
  checker: ts.TypeChecker,
  call: ts.CallExpression,
  cache?: WeakMap<ts.CallExpression, ResolvedCallee | null>,
): ResolvedCallee | null {
  const cached = cache?.get(call);
  if (cached !== undefined) return cached;
  const resolved = resolveCalleeUncached(checker, call);
  cache?.set(call, resolved);
  return resolved;
}

function resolveCalleeUncached(
  checker: ts.TypeChecker,
  call: ts.CallExpression,
): ResolvedCallee | null {
  const expr = call.expression;
  if (
    ts.isPropertyAccessExpression(expr) &&
    ts.isIdentifier(expr.expression) &&
    expr.expression.text === "Bun"
  ) {
    return { name: "Bun.write", module: "bun", symbol: resolveExpressionSymbol(checker, expr) };
  }
  if (
    ts.isElementAccessExpression(expr) &&
    ts.isIdentifier(expr.expression) &&
    expr.expression.text === "Bun"
  ) {
    const name = elementAccessName(expr);
    if (name === "write") return { name: "Bun.write", module: "bun", symbol: undefined };
  }

  const symbol = resolveExpressionSymbol(checker, expr);
  const originalImport = checker.getSymbolAtLocation(
    ts.isIdentifier(expr) ? expr : ts.isPropertyAccessExpression(expr) ? expr.name : expr,
  );
  const exportName = importedExportName(originalImport) ?? importedExportName(symbol);
  const moduleName = importModuleSpecifier(originalImport) ?? importModuleSpecifier(symbol);
  const declared = declarationFile(symbol);
  const followed = ts.isIdentifier(expr)
    ? followLocalInitializer(call.getSourceFile(), expr.text)
    : null;
  const followedName =
    followed && ts.isPropertyAccessExpression(followed)
      ? followed.name.text
      : followed && ts.isElementAccessExpression(followed)
        ? elementAccessName(followed)
        : followed && ts.isIdentifier(followed)
          ? (importBindings(call.getSourceFile()).get(followed.text)?.exported ?? followed.text)
          : null;
  const name =
    followedName && FS_WRITE_APIS.has(followedName)
      ? followedName
      : exportName && exportName !== "*" && exportName !== "default"
        ? exportName
        : (symbol?.getName() ??
          (ts.isIdentifier(expr)
            ? expr.text
            : ts.isPropertyAccessExpression(expr)
              ? expr.name.text
              : ts.isElementAccessExpression(expr)
                ? (elementAccessName(expr) ?? "")
                : ""));

  if (name === "write" && (declared.includes("mimic-bun") || symbol?.getName() === "write")) {
    const object = ts.isPropertyAccessExpression(expr) ? expr.expression : null;
    if (object && ts.isIdentifier(object) && object.text === "Bun") {
      return { name: "Bun.write", module: "bun", symbol };
    }
  }

  if (FS_WRITE_APIS.has(name) || name === "Bun.write") {
    const fsModule =
      (moduleName && FS_MODULES.has(moduleName)) ||
      declared.includes("mimic-fs") ||
      declared.includes("/fs") ||
      declared.includes("node:fs") ||
      syntacticFsWrite(call);
    if (name === "Bun.write" || fsModule || FS_WRITE_APIS.has(symbol?.getName() ?? "")) {
      return { name: name === "write" ? "Bun.write" : name, module: moduleName, symbol };
    }
  }

  if (FORBIDDEN_TEST_WRITERS.has(name) || name === "generateAgentOutputs") {
    return { name, module: moduleName, symbol };
  }
  return name ? { name, module: moduleName, symbol } : null;
}

function resolveExpr(node: ts.Expression, bindings: Map<string, string>): string | null {
  if (ts.isAwaitExpression(node) || ts.isParenthesizedExpression(node)) {
    return resolveExpr(node.expression, bindings);
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isIdentifier(node)) {
    if (node.text === "ROOT" || node.text === "root") return "";
    if (node.text === "DIST") return "site/dist";
    if (node.text === "SITE") return "site";
    if (node.text === "AGENT_OUT") return "site/dist/agent";
    return bindings.get(node.text) ?? null;
  }
  if (ts.isCallExpression(node)) {
    const callee = node.expression;
    const name = ts.isIdentifier(callee)
      ? callee.text
      : ts.isPropertyAccessExpression(callee)
        ? callee.name.text
        : "";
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
    if (name === "tmpdir") return "tmpdir";
    if (name === "mkdtemp") {
      const inner = node.arguments[0] ? resolveExpr(node.arguments[0], bindings) : null;
      return inner ?? "tmpdir";
    }
  }
  return null;
}

const bindingCache = new WeakMap<ts.SourceFile, Map<string, string>>();

function collectBindings(source: ts.SourceFile): Map<string, string> {
  const cached = bindingCache.get(source);
  if (cached) return cached;
  const bindings = new Map<string, string>();
  const visit = (node: ts.Node, depth = 0) => {
    if (depth > 400) {
      throw new Error(`collectBindings overflow in ${source.fileName} kind=${node.kind}`);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const resolved = resolveExpr(node.initializer, bindings);
      if (resolved !== null) bindings.set(node.name.text, resolved);
    }
    ts.forEachChild(node, (child) => visit(child, depth + 1));
  };
  visit(source);
  bindingCache.set(source, bindings);
  return bindings;
}

function writeHitsInSource(
  analyzer: Analyzer,
  source: ts.SourceFile,
  fileLabel: string,
): WriteHit[] {
  const bindings = collectBindings(source);
  const hits: WriteHit[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = resolveCallee(analyzer.checker, node, analyzer.calleeCache);
      if (callee && (FS_WRITE_APIS.has(callee.name) || callee.name === "Bun.write")) {
        const argIndex = DEST_ARG_APIS.has(callee.name) ? 1 : 0;
        const arg = node.arguments[argIndex] ?? node.arguments[0];
        hits.push({
          file: fileLabel,
          callee: callee.name,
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

export function extractWrites(file: string, sourceText: string): WriteHit[] {
  const absolute = resolve(ROOT, file);
  const analyzer = createAnalyzer(ROOT, [absolute], new Map([[absolute, sourceText]]));
  return writeHitsInSource(analyzer, sourceFileOf(analyzer, absolute), file);
}

export function analyzeVirtualWrites(files: Record<string, string>): WriteHit[] {
  const virtual = new Map(
    Object.entries(files).map(([file, text]) => [resolve("/virtual", file), text]),
  );
  const analyzer = createAnalyzer("/virtual", [...virtual.keys()], virtual);
  return [...virtual.keys()].flatMap((file) =>
    writeHitsInSource(analyzer, sourceFileOf(analyzer, file), file),
  );
}

function hitsSharedPath(hit: WriteHit): boolean {
  const haystack = `${hit.target ?? ""} ${hit.text}`;
  return SHARED_PATH_MARKERS.some((marker) => haystack.includes(marker));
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

function functionLikeBody(symbol: ts.Symbol | undefined): ts.Node | undefined {
  for (const declaration of symbol?.declarations ?? []) {
    if (
      ts.isFunctionDeclaration(declaration) ||
      ts.isMethodDeclaration(declaration) ||
      ts.isFunctionExpression(declaration) ||
      ts.isArrowFunction(declaration)
    ) {
      return declaration.body ?? declaration;
    }
    if (ts.isVariableDeclaration(declaration) && declaration.initializer) {
      const init = declaration.initializer;
      if (ts.isFunctionExpression(init) || ts.isArrowFunction(init)) return init.body ?? init;
    }
  }
  return undefined;
}

function isLocalSource(fileName: string): boolean {
  const normalized = fileName.replace(/\\/g, "/");
  return normalized.includes("/tools/") || normalized.includes("/tests/");
}

async function collectModuleWrites(
  analyzer: Analyzer,
  file: string,
  seen = new Set<string>(),
): Promise<WriteHit[]> {
  const absolute = resolve(analyzer.root, file);
  if (seen.has(absolute)) return [];
  seen.add(absolute);
  const cached = analyzer.moduleWriteCache.get(absolute);
  if (cached) return cached;
  let source: ts.SourceFile;
  try {
    source = sourceFileOf(analyzer, absolute);
  } catch {
    const text = await readFile(absolute, "utf8");
    source = ts.createSourceFile(absolute, text, ts.ScriptTarget.Latest, true);
    const hits: WriteHit[] = [];
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && syntacticFsWrite(node)) {
        const arg = node.arguments[0];
        hits.push({
          file: relative(analyzer.root, absolute) || absolute,
          callee: "writeFile",
          target:
            arg && (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg))
              ? arg.text
              : null,
          text: arg ? arg.getText(source) : "",
        });
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    analyzer.moduleWriteCache.set(absolute, hits);
    return hits;
  }
  const hits = writeHitsInSource(analyzer, source, relative(analyzer.root, absolute) || absolute);
  const seenSymbols = new Set<ts.Symbol>();
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const symbol = resolveExpressionSymbol(analyzer.checker, node.expression);
      const declaration = symbol?.declarations?.[0];
      const targetFile = declaration?.getSourceFile().fileName;
      if (
        symbol &&
        declaration &&
        targetFile &&
        isLocalSource(targetFile) &&
        resolve(targetFile) !== absolute &&
        !seenSymbols.has(symbol)
      ) {
        seenSymbols.add(symbol);
        const body = functionLikeBody(symbol);
        if (body) {
          hits.push(
            ...writeHitsInNode(
              analyzer,
              declaration.getSourceFile(),
              body,
              relative(analyzer.root, targetFile) || targetFile,
            ),
          );
          visit(body);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  analyzer.moduleWriteCache.set(absolute, hits);
  return hits;
}

function writeHitsInNode(
  analyzer: Analyzer,
  source: ts.SourceFile,
  root: ts.Node,
  fileLabel: string,
): WriteHit[] {
  const bindings = collectBindings(source);
  const hits: WriteHit[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = resolveCallee(analyzer.checker, node, analyzer.calleeCache);
      if (callee && (FS_WRITE_APIS.has(callee.name) || callee.name === "Bun.write")) {
        const argIndex = DEST_ARG_APIS.has(callee.name) ? 1 : 0;
        const arg = node.arguments[argIndex] ?? node.arguments[0];
        hits.push({
          file: fileLabel,
          callee: callee.name,
          target: arg ? resolveExpr(arg, bindings) : null,
          text: arg ? arg.getText(source) : "",
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(root);
  return hits;
}

export async function detectedWritesForTask(
  name: CiTaskName,
  scripts: Record<string, string>,
  root = ROOT,
): Promise<SharedArtifact[]> {
  const expanded = expandTaskCommand(CI_TASKS[name].cmd, scripts);
  const analyzer = await repoAnalyzer(root);
  const artifacts = new Set<SharedArtifact>();
  for (const command of expanded) {
    if (command.kind === "astro-build") {
      artifacts.add("site/.astro");
      artifacts.add("site/dist");
    } else if (command.kind === "astro-check") {
      if (command.writesDotAstro) artifacts.add("site/.astro");
    } else if (command.kind === "tool") {
      for (const artifact of writesFromHits(await collectModuleWrites(analyzer, command.file))) {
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

function forbiddenWriterName(checker: ts.TypeChecker, expr: ts.Expression): string | null {
  const symbol = resolveExpressionSymbol(checker, expr);
  const original = checker.getSymbolAtLocation(
    ts.isIdentifier(expr) ? expr : ts.isPropertyAccessExpression(expr) ? expr.name : expr,
  );
  const names = [
    importedExportName(original),
    importedExportName(symbol),
    symbol?.getName(),
    ts.isIdentifier(expr) ? expr.text : null,
    ts.isPropertyAccessExpression(expr) ? expr.name.text : null,
    ts.isElementAccessExpression(expr) ? elementAccessName(expr) : null,
  ];
  for (const name of names) {
    if (name && FORBIDDEN_TEST_WRITERS.has(name)) return name;
  }
  return null;
}

export function findTestWriteViolationsInSources(
  files: Record<string, string>,
  root = "/virtual",
): string[] {
  const virtual = new Map(Object.entries(files).map(([file, text]) => [resolve(root, file), text]));
  const analyzer = createAnalyzer(root, [...virtual.keys()], virtual);
  return collectTestViolations(analyzer, [...virtual.keys()]);
}

function collectTestViolations(analyzer: Analyzer, files: string[]): string[] {
  const issues: string[] = [];
  for (const file of files) {
    const source = sourceFileOf(analyzer, file);
    const rel = relative(analyzer.root, source.fileName) || source.fileName;
    const visit = (node: ts.Node) => {
      if (ts.isImportDeclaration(node) && node.importClause) {
        const clause = node.importClause;
        if (clause.name && FORBIDDEN_TEST_WRITERS.has(clause.name.text)) {
          issues.push(`${rel} imports ${clause.name.text}`);
        }
        const bindings = clause.namedBindings;
        if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            const original = (element.propertyName ?? element.name).text;
            if (
              FORBIDDEN_TEST_WRITERS.has(original) ||
              FORBIDDEN_TEST_WRITERS.has(element.name.text)
            ) {
              issues.push(`${rel} imports ${original}`);
            }
          }
        }
        if (bindings && ts.isNamespaceImport(bindings)) {
          const moduleSymbol = analyzer.checker.getSymbolAtLocation(bindings.name);
          const exports = moduleSymbol ? analyzer.checker.getExportsOfModule(moduleSymbol) : [];
          for (const exported of exports) {
            if (FORBIDDEN_TEST_WRITERS.has(exported.getName())) {
              issues.push(`${rel} imports ${exported.getName()}`);
            }
          }
        }
      }
      if (ts.isCallExpression(node)) {
        const writer = forbiddenWriterName(analyzer.checker, node.expression);
        if (writer) issues.push(`${rel} calls ${writer}`);
        const callee = resolveCallee(analyzer.checker, node, analyzer.calleeCache);
        if (callee?.name === "generateAgentOutputs") {
          const arg = node.arguments[0];
          const target = arg ? resolveExpr(arg, collectBindings(source)) : null;
          if (
            !arg ||
            target === null ||
            SHARED_PATH_MARKERS.some((marker) => target.includes(marker))
          ) {
            issues.push(`${rel} calls generateAgentOutputs on a shared output path`);
          }
        }
      }
      if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0])
      ) {
        const spec = node.arguments[0].text;
        if (spec.includes("generate-tokens") || spec.includes("layout-compiler")) {
          issues.push(`${rel} dynamically imports ${spec}`);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    for (const hit of writeHitsInSource(analyzer, source, rel)) {
      if (hitsSharedPath(hit)) {
        issues.push(`${rel} writes shared path via ${hit.callee}: ${hit.target ?? hit.text}`);
      }
    }
  }
  return issues;
}

export async function findTestWriteViolations(root = ROOT): Promise<string[]> {
  const analyzer = await repoAnalyzer(root);
  const files = await listTsFiles(join(root, "tests"));
  return collectTestViolations(analyzer, files);
}
