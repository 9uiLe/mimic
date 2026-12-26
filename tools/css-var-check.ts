import { readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import ts from "typescript";
import { parseCached, readSourceCached, safeWalk } from "./ast-program";
import { isInsideTopLevelBeforePanel } from "./exempt-scope";

export type CssVarIssue = {
  file: string;
  line: number;
  message: string;
};

const VAR_PATTERN = /var\(\s*(--[A-Za-z0-9-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g;
const DECL_PATTERN = /(--[A-Za-z0-9-]+)\s*:/g;
const RAW_COLOR =
  /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|rgba?\(|hsla?\(/i;

export async function checkCssCustomProperties(root: string): Promise<CssVarIssue[]> {
  const defined = await loadDefinedProperties(root);
  const issues: CssVarIssue[] = [];
  const files = await listScanFiles(root);
  const themeDefined = new Map<string, Set<string>>();
  for (const file of files) {
    const rel = relative(root, file);
    const source = await readSourceCached(file);
    if (!source.includes("var(--")) continue;
    const fileDefined = await definedPropertiesForFile(root, rel, defined, themeDefined);
    if (file.endsWith(".css") || file.endsWith(".astro")) {
      issues.push(...scanCssVars(rel, source, fileDefined));
    } else if (file.endsWith(".tsx") || file.endsWith(".jsx")) {
      const regexIssues = scanCssVars(rel, source, fileDefined);
      if (regexIssues.some((issue) => issue.message.includes("raw color"))) {
        issues.push(...scanTsxVars(rel, source, fileDefined));
      } else {
        issues.push(...regexIssues);
      }
    }
  }
  return issues;
}

export function scanCssVars(file: string, source: string, defined: Set<string>): CssVarIssue[] {
  const local = new Set(defined);
  for (const match of source.matchAll(DECL_PATTERN)) {
    if (match[1]) local.add(match[1]);
  }
  return collectVarIssues(file, source, local, false);
}

export function scanTsxVars(file: string, source: string, defined: Set<string>): CssVarIssue[] {
  const sourceFile = parseCached(file, source);
  const local = new Set(defined);
  for (const match of source.matchAll(DECL_PATTERN)) {
    if (match[1]) local.add(match[1]);
  }
  const issues: CssVarIssue[] = [];
  const visit = (node: ts.Node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateExpression(node)
    ) {
      const text = ts.isTemplateExpression(node) ? node.getText(sourceFile) : node.text;
      const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
      issues.push(
        ...collectVarIssues(file, text, local, isInsideTopLevelBeforePanel(node, sourceFile), line),
      );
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
      for (const match of source.matchAll(DECL_PATTERN)) {
        if (match[1]) defined.add(match[1]);
      }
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
      for (const match of source.matchAll(DECL_PATTERN)) {
        if (match[1]) extra.add(match[1]);
      }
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

function collectVarIssues(
  file: string,
  source: string,
  defined: Set<string>,
  beforeDemo: boolean,
  lineOffset = 1,
): CssVarIssue[] {
  const issues: CssVarIssue[] = [];
  for (const match of source.matchAll(VAR_PATTERN)) {
    const name = match[1];
    const fallback = match[2]?.trim();
    const line = lineOffset + source.slice(0, match.index ?? 0).split("\n").length - 1;
    if (!name) {
      issues.push({
        file,
        line,
        message: "CSS custom property reference could not be statically resolved",
      });
      continue;
    }
    if (!defined.has(name)) {
      issues.push({
        file,
        line,
        message: `${name} is not a defined CSS custom property`,
      });
    }
    if (fallback && RAW_COLOR.test(fallback) && !beforeDemo) {
      issues.push({
        file,
        line,
        message: `var(${name}) fallback must not use a raw color literal`,
      });
    }
  }
  return issues;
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
