import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { ROOT } from "./paths";
import {
  ALLOWED_SPACING_PX,
  checkSpacingCssValue,
  checkSpacingJsValue,
  normalizeSpacingProperty,
  type SpacingIssue,
} from "./spacing";

const SCAN_ROOTS = ["site/src", "content", "tools"];
const SCAN_EXTENSIONS = new Set([".css", ".astro", ".ts", ".tsx"]);
const SKIP_FILES = new Set([
  "tools/spacing.ts",
  "tools/spacing-check.ts",
  "tools/layout-compiler.ts",
]);

export async function checkSpacing(root = ROOT): Promise<SpacingIssue[]> {
  const issues: SpacingIssue[] = [];
  issues.push(...(await checkSpacingTokens(root)));
  const files = await listScanFiles(root);
  for (const file of files) {
    const source = await readFile(file, "utf8");
    const rel = relative(root, file);
    if (SKIP_FILES.has(rel)) continue;
    if (file.endsWith(".css")) {
      issues.push(...scanCss(rel, source));
    } else if (file.endsWith(".astro")) {
      issues.push(...scanAstro(rel, source));
    } else {
      issues.push(...scanScript(rel, source, file.endsWith(".tsx") || file.endsWith(".jsx")));
    }
  }
  return issues;
}

export async function checkSpacingTokens(root = ROOT): Promise<SpacingIssue[]> {
  const issues: SpacingIssue[] = [];
  const tokenPath = join(root, "content/tokens/tokens.json");
  const raw = JSON.parse(await readFile(tokenPath, "utf8")) as {
    space?: Record<string, { $value?: unknown }>;
  };
  const space = raw.space ?? {};
  const keys = Object.keys(space)
    .map(Number)
    .sort((a, b) => a - b)
    .map(String);
  const expected = ALLOWED_SPACING_PX.map(String);
  if (keys.join(",") !== expected.join(",")) {
    issues.push({
      file: "content/tokens/tokens.json",
      line: 1,
      property: "space",
      value: keys.join(", "),
      message: `space tokens must be exactly ${expected.join(", ")}`,
    });
  }
  for (const px of ALLOWED_SPACING_PX) {
    const value = space[String(px)]?.$value;
    if (value !== `${px}px`) {
      issues.push({
        file: "content/tokens/tokens.json",
        line: 1,
        property: `space.${px}`,
        value: String(value ?? ""),
        message: `space.${px} must be ${px}px`,
      });
    }
  }
  return issues;
}

async function listScanFiles(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const scanRoot of SCAN_ROOTS) {
    await walk(join(root, scanRoot), files);
  }
  return files.sort();
}

async function walk(dir: string, files: string[]): Promise<void> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "dist" || entry.name === "node_modules") continue;
        await walk(path, files);
        continue;
      }
      const ext = path.slice(path.lastIndexOf("."));
      if (SCAN_EXTENSIONS.has(ext)) files.push(path);
    }
  } catch {
    return;
  }
}

export function scanCss(file: string, source: string): SpacingIssue[] {
  const issues: SpacingIssue[] = [];
  const stripped = stripCssComments(source);
  const declaration =
    /(?:^|[{;}])\s*(padding(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|gap|row-gap|column-gap|grid-gap|grid-row-gap|grid-column-gap)\s*:\s*([^;}{]+)/gi;
  for (const match of stripped.matchAll(declaration)) {
    const propertyName = match[1];
    const value = match[2];
    if (!propertyName || value === undefined) continue;
    const property = normalizeSpacingProperty(propertyName);
    if (!property) continue;
    const message = checkSpacingCssValue(property, value);
    if (!message) continue;
    issues.push({
      file,
      line: lineAt(source, match.index ?? 0),
      property,
      value: value.trim(),
      message,
    });
  }
  return issues;
}

export function scanAstro(file: string, source: string): SpacingIssue[] {
  const issues: SpacingIssue[] = [];
  const styleBlocks = source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi);
  for (const match of styleBlocks) {
    const css = match[1] ?? "";
    const offset = match.index ?? 0;
    for (const issue of scanCss(file, css)) {
      issues.push({ ...issue, line: lineAt(source, offset) + issue.line - 1 });
    }
  }
  const attr = /\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi;
  for (const match of source.matchAll(attr)) {
    issues.push(
      ...scanCss(file, `x{${match[2] ?? ""}}`).map((issue) => ({
        ...issue,
        line: lineAt(source, match.index ?? 0),
      })),
    );
  }
  return issues;
}

export function scanScript(file: string, source: string, _tsx = false): SpacingIssue[] {
  const issues: SpacingIssue[] = [];
  const stripped = stripJsComments(source);

  const styleAttr = /\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi;
  for (const match of stripped.matchAll(styleAttr)) {
    issues.push(
      ...scanCss(file, `x{${match[2] ?? ""}}`).map((issue) => ({
        ...issue,
        line: lineAt(source, match.index ?? 0),
      })),
    );
  }

  const assignment =
    /(?:^|[,{;\s])((?:padding|margin)(?:[A-Z][A-Za-z]+)?|gap|rowGap|columnGap)\s*:\s*([^,\n}]+)/g;
  for (const match of stripped.matchAll(assignment)) {
    const propertyName = match[1];
    const raw = match[2];
    if (!propertyName || raw === undefined) continue;
    const property = normalizeSpacingProperty(propertyName);
    if (!property) continue;
    issues.push(...checkJsSpacingExpression(file, source, property, raw, match.index ?? 0));
  }

  const strings = /(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
  for (const match of stripped.matchAll(strings)) {
    const text = match[2] ?? "";
    if (!looksLikeCssSpacing(text)) continue;
    issues.push(
      ...scanCss(file, text).map((issue) => ({
        ...issue,
        line: lineAt(source, match.index ?? 0),
      })),
    );
  }

  return dedupe(issues);
}

function checkJsSpacingExpression(
  file: string,
  source: string,
  property: NonNullable<ReturnType<typeof normalizeSpacingProperty>>,
  raw: string,
  index: number,
): SpacingIssue[] {
  const line = lineAt(source, index);
  const expression = raw.trim().replace(/,$/, "");
  if (!expression || expression === "undefined" || expression === "null") return [];

  const ternary = /^([\s\S]+?)\?([\s\S]+):([\s\S]+)$/.exec(expression);
  if (ternary?.[2] !== undefined && ternary[3] !== undefined) {
    return [
      ...checkJsSpacingExpression(file, source, property, ternary[2], index),
      ...checkJsSpacingExpression(file, source, property, ternary[3], index),
    ];
  }

  const stringLiteral = /^(["'`])([\s\S]*)\1$/.exec(expression);
  if (stringLiteral?.[2] !== undefined) {
    const message = checkSpacingJsValue(property, stringLiteral[2]);
    return message ? [{ file, line, property, value: stringLiteral[2], message }] : [];
  }

  if (/^-?\d+(?:\.\d+)?$/.test(expression)) {
    const value = Number(expression);
    const message = checkSpacingJsValue(property, value);
    return message ? [{ file, line, property, value: expression, message }] : [];
  }

  const cssCandidate = expression.replace(/;+\s*$/, "");
  if (checkSpacingCssValue(property, cssCandidate) === null) {
    return [];
  }

  return [
    {
      file,
      line,
      property,
      value: expression,
      message: `${property}: spacing must be a literal 0/4/8/16/24/32 px value, auto, or --space-* token`,
    },
  ];
}

function stripJsComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function looksLikeCssSpacing(text: string): boolean {
  return /(?:^|[{\s;])(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?\s*:/i.test(text);
}

function stripCssComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "));
}

function lineAt(source: string, index: number): number {
  return source.slice(0, Math.max(0, index)).split("\n").length;
}

function dedupe(issues: SpacingIssue[]): SpacingIssue[] {
  const seen = new Set<string>();
  const result: SpacingIssue[] = [];
  for (const issue of issues) {
    const key = `${issue.file}:${issue.line}:${issue.property}:${issue.value}:${issue.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(issue);
  }
  return result;
}

if (import.meta.main) {
  const issues = await checkSpacing();
  if (issues.length) {
    for (const issue of issues) {
      console.error(
        `${issue.file}:${issue.line} ${issue.message} (${issue.property}: ${issue.value})`,
      );
    }
    process.exit(1);
  }
  console.log("spacing check passed");
}
