import { readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import ts from "typescript";
import {
  type GuardrailAnalyzer,
  parseCached,
  readSourceCached,
  safeWalk,
  sourceFileFromAnalyzer,
} from "./ast-program";
import { stripCssCommentsPreservingLines } from "./ast-scan";
import { isInsideTopLevelBeforePanel } from "./exempt-scope";
import { type ResolveContext, resolveStaticStrings } from "./static-resolve";

export type CssVarIssue = {
  file: string;
  line: number;
  message: string;
};

const DECL_PATTERN = /(--[A-Za-z0-9-]+)\s*:/g;
const VAR_NAME = /^--[A-Za-z0-9-]+$/;
const MAX_TEMPLATE_VALUES = 12;

export async function checkCssCustomProperties(
  root: string,
  analyzer?: GuardrailAnalyzer,
): Promise<CssVarIssue[]> {
  const defined = await loadDefinedProperties(root);
  const issues: CssVarIssue[] = [];
  const files = await listScanFiles(root);
  const themeDefined = new Map<string, Set<string>>();
  for (const file of files) {
    const rel = relative(root, file);
    const source = await readSourceCached(file);
    if (!source.includes("var(")) continue;
    const fileDefined = await definedPropertiesForFile(root, rel, defined, themeDefined);
    if (file.endsWith(".css") || file.endsWith(".astro")) {
      issues.push(...scanCssVars(rel, source, fileDefined));
    } else if (file.endsWith(".tsx") || file.endsWith(".jsx")) {
      issues.push(...scanTsxVars(rel, source, fileDefined, analyzer));
    }
  }
  return issues;
}

export function scanCssVars(file: string, source: string, defined: Set<string>): CssVarIssue[] {
  const stripped = stripCssCommentsPreservingLines(source);
  const local = collectDeclaredProperties(stripped, defined);
  return collectVarIssues(file, stripped, local, false);
}

export function scanTsxVars(
  file: string,
  source: string,
  defined: Set<string>,
  analyzer?: GuardrailAnalyzer,
): CssVarIssue[] {
  const sourceFile =
    (analyzer ? sourceFileFromAnalyzer(analyzer, file) : undefined) ?? parseCached(file, source);
  const local = collectDeclaredProperties(stripCssCommentsPreservingLines(source), defined);
  const ctx: ResolveContext = { sourceFile, checker: analyzer?.checker };
  const issues: CssVarIssue[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
      issues.push(
        ...collectVarIssues(
          file,
          node.text,
          local,
          isInsideTopLevelBeforePanel(node, sourceFile, analyzer),
          line,
        ),
      );
    } else if (ts.isTemplateExpression(node)) {
      issues.push(...scanTemplateVars(file, sourceFile, node, local, ctx, analyzer));
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return issues;
}

export async function loadDefinedProperties(root: string): Promise<Set<string>> {
  const defined = new Set<string>();
  const raw = JSON.parse(
    await readFile(join(root, "content/tokens/tokens.json"), "utf8"),
  ) as unknown;
  for (const name of tokenPropertyNames(raw)) defined.add(name);
  for (const file of [
    "site/src/styles/tokens.css",
    "site/src/styles/crap.css",
    "site/src/styles/global.css",
    "site/src/layouts/BaseLayout.astro",
  ]) {
    try {
      const source = await readSourceCached(join(root, file));
      for (const name of declaredPropertyNames(source)) defined.add(name);
    } catch {
      // Generated token CSS may be absent until `bun run tokens`.
    }
  }
  return defined;
}

export async function definedPropertiesForFile(
  root: string,
  rel: string,
  base?: Set<string>,
  themeCache = new Map<string, Set<string>>(),
): Promise<Set<string>> {
  const defined = new Set(base ?? (await loadDefinedProperties(root)));
  const theme = rel.match(/^content\/themes\/[^/]+\//)?.[0];
  if (!theme) return defined;
  let extra = themeCache.get(theme);
  if (!extra) {
    extra = new Set<string>();
    try {
      const source = await readSourceCached(join(root, theme, "styles.css"));
      for (const name of declaredPropertyNames(source)) extra.add(name);
    } catch {
      // Themes without a local stylesheet rely on the shared definition set.
    }
    themeCache.set(theme, extra);
  }
  for (const name of extra) defined.add(name);
  return defined;
}

export function tokenPropertyNames(raw: unknown): string[] {
  const names: string[] = [];
  flattenTokenNames(raw, [], names);
  return names;
}

function flattenTokenNames(node: unknown, prefix: string[], names: string[]): void {
  if (node && typeof node === "object" && "$value" in node) {
    if (prefix.length) names.push(`--${prefix.join("-")}`);
    return;
  }
  if (!node || typeof node !== "object") return;
  if (prefix.length === 0 && "color" in node) {
    const color = (node as { color?: { light?: Record<string, unknown> } }).color;
    if (color?.light) {
      for (const key of Object.keys(color.light)) {
        if (!key.startsWith("$")) names.push(`--color-${key}`);
      }
    }
  }
  for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
    if (key.startsWith("$") || (prefix.length === 0 && key === "color")) continue;
    flattenTokenNames(child, [...prefix, key], names);
  }
}

function declaredPropertyNames(source: string): string[] {
  const names: string[] = [];
  for (const match of stripCssCommentsPreservingLines(source).matchAll(DECL_PATTERN)) {
    if (match[1]) names.push(match[1]);
  }
  return names;
}

function collectDeclaredProperties(source: string, defined: Set<string>): Set<string> {
  const local = new Set(defined);
  for (const name of declaredPropertyNames(source)) local.add(name);
  return local;
}

function scanTemplateVars(
  file: string,
  sourceFile: ts.SourceFile,
  node: ts.TemplateExpression,
  defined: Set<string>,
  ctx: ResolveContext,
  analyzer?: GuardrailAnalyzer,
): CssVarIssue[] {
  const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const beforeDemo = isInsideTopLevelBeforePanel(node, sourceFile, analyzer);
  const resolved = resolveTemplateStrings(node, ctx);
  if (!resolved) {
    if (templateMayContainVar(node)) {
      return [
        {
          file,
          line,
          message: "CSS custom property reference could not be statically resolved",
        },
      ];
    }
    return [];
  }
  const issues: CssVarIssue[] = [];
  for (const text of resolved) {
    issues.push(...collectVarIssues(file, text, defined, beforeDemo, line));
  }
  return issues;
}

function templateMayContainVar(node: ts.TemplateExpression): boolean {
  if (textMayContainVar(node.head.text)) return true;
  return node.templateSpans.some(
    (span) => textMayContainVar(span.literal.text) || textMayContainVar(span.expression.getText()),
  );
}

function textMayContainVar(text: string): boolean {
  return text.includes("var(") || /--[A-Za-z0-9-]+/.test(text);
}

function resolveTemplateStrings(node: ts.TemplateExpression, ctx: ResolveContext): string[] | null {
  let prefixes = [node.head.text];
  for (const span of node.templateSpans) {
    const values = resolveStaticStrings(span.expression, ctx);
    if (!values?.length) return null;
    const next: string[] = [];
    for (const prefix of prefixes) {
      for (const value of values) {
        next.push(`${prefix}${value}${span.literal.text}`);
        if (next.length > MAX_TEMPLATE_VALUES) return null;
      }
    }
    prefixes = next;
  }
  return prefixes;
}

function collectVarIssues(
  file: string,
  source: string,
  defined: Set<string>,
  beforeDemo: boolean,
  lineOffset = 1,
): CssVarIssue[] {
  const issues: CssVarIssue[] = [];
  let index = 0;
  while (index < source.length) {
    const start = source.indexOf("var(", index);
    if (start < 0) break;
    const line = lineOffset + source.slice(0, start).split("\n").length - 1;
    const parsed = parseVarCall(source, start);
    if (!parsed) {
      issues.push({
        file,
        line,
        message: "CSS custom property reference could not be statically resolved",
      });
      index = start + 4;
      continue;
    }
    issues.push(...validateVarCall(file, line, parsed, defined, beforeDemo));
    index = parsed.end;
  }
  return issues;
}

type ParsedVar = {
  name: string;
  fallback: string | null;
  end: number;
};

function parseVarCall(source: string, start: number): ParsedVar | null {
  let cursor = start + 4;
  cursor = skipWs(source, cursor);
  const nameStart = cursor;
  if (source[cursor] !== "-" || source[cursor + 1] !== "-") return null;
  cursor += 2;
  while (cursor < source.length && /[A-Za-z0-9-]/.test(source[cursor] ?? "")) cursor += 1;
  const name = source.slice(nameStart, cursor);
  if (!VAR_NAME.test(name)) return null;
  cursor = skipWs(source, cursor);
  if (source[cursor] === ")") return { name, fallback: null, end: cursor + 1 };
  if (source[cursor] !== ",") return null;
  cursor += 1;
  const fallbackStart = cursor;
  const end = findMatchingParen(source, start + 3);
  if (end < 0) return null;
  return { name, fallback: source.slice(fallbackStart, end).trim(), end: end + 1 };
}

function findMatchingParen(source: string, openIndex: number): number {
  let depth = 0;
  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index];
    if (char === "(") depth += 1;
    else if (char === ")") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function skipWs(source: string, index: number): number {
  let cursor = index;
  while (cursor < source.length && /\s/.test(source[cursor] ?? "")) cursor += 1;
  return cursor;
}

function validateVarCall(
  file: string,
  line: number,
  parsed: ParsedVar,
  defined: Set<string>,
  beforeDemo: boolean,
): CssVarIssue[] {
  const issues: CssVarIssue[] = [];
  if (!defined.has(parsed.name)) {
    issues.push({
      file,
      line,
      message: `${parsed.name} is not a defined CSS custom property`,
    });
  }
  if (parsed.fallback === null || parsed.fallback === "") return issues;
  const nested = parseStandaloneVar(parsed.fallback);
  if (nested) {
    issues.push(...validateVarCall(file, line, nested, defined, beforeDemo));
    return issues;
  }
  if (!beforeDemo) {
    issues.push({
      file,
      line,
      message: `var(${parsed.name}) fallback must be a CSS custom property reference`,
    });
  }
  return issues;
}

function parseStandaloneVar(value: string): ParsedVar | null {
  const trimmed = value.trim();
  if (!trimmed.startsWith("var(")) return null;
  const parsed = parseVarCall(trimmed, 0);
  if (!parsed || parsed.end !== trimmed.length) return null;
  return parsed;
}

async function listScanFiles(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const scanRoot of ["site/src", "content/themes"]) {
    await walk(join(root, scanRoot), files, root);
  }
  return files.sort();
}

async function walk(dir: string, files: string[], root: string): Promise<void> {
  try {
    await safeWalk(root, dir, files, (name) => /\.(?:css|tsx|jsx|astro)$/.test(name));
  } catch {
    return;
  }
}
