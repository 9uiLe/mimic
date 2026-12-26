import { readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { parseTokens } from "../schema/tokens";
import { type GuardrailAnalyzer, getSharedAnalyzer, readSourceCached } from "./ast-program";
import {
  lineAt,
  listScanFiles,
  scanAstroStyles,
  scanScriptStyles,
  stripCssCommentsPreservingLines,
} from "./ast-scan";
import { scanExemptSource } from "./exempt-scope";
import { ROOT } from "./paths";
import {
  checkSpacingCssValue,
  checkSpacingJsValue,
  normalizeSpacingProperty,
  type SpacingIssue,
} from "./spacing";

const SKIP_FILES = new Set([
  "tools/spacing.ts",
  "tools/spacing-check.ts",
  "tools/layout-compiler.ts",
  "tools/ast-scan.ts",
  "schema/tokens.ts",
]);

export async function checkSpacing(
  root = ROOT,
  analyzer?: GuardrailAnalyzer,
): Promise<SpacingIssue[]> {
  const shared = analyzer ?? (await getSharedAnalyzer(root));
  const issues: SpacingIssue[] = [];
  issues.push(...(await checkSpacingTokens(root)));
  const files = await listScanFiles(root);
  for (const file of files) {
    const source = await readSourceCached(file);
    const rel = relative(root, file);
    if (SKIP_FILES.has(rel)) continue;
    if (file.endsWith(".css")) {
      issues.push(...scanCss(rel, source));
    } else if (file.endsWith(".astro")) {
      issues.push(...scanAstro(rel, source, shared));
    } else {
      issues.push(...scanScript(rel, source, false, shared));
    }
    if (
      (file.endsWith(".tsx") || file.endsWith(".astro") || file.endsWith(".ts")) &&
      source.includes("data-spacing-exempt")
    ) {
      for (const issue of scanExemptSource(rel, source, shared)) {
        if (issue.property !== "data-spacing-exempt") continue;
        issues.push({
          file: issue.file,
          line: issue.line,
          property: issue.property,
          value: issue.value,
          message: issue.message,
        });
      }
    }
  }
  return issues;
}

export async function checkSpacingTokens(root = ROOT): Promise<SpacingIssue[]> {
  try {
    parseTokens(JSON.parse(await readFile(join(root, "content/tokens/tokens.json"), "utf8")));
    return [];
  } catch (error) {
    return [
      {
        file: "content/tokens/tokens.json",
        line: 1,
        property: "space",
        value: "",
        message: error instanceof Error ? error.message : "tokens.json failed schema validation",
      },
    ];
  }
}

export function scanCss(file: string, source: string): SpacingIssue[] {
  const issues: SpacingIssue[] = [];
  const stripped = stripCssCommentsPreservingLines(source);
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

export function scanAstro(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
): SpacingIssue[] {
  const issues: SpacingIssue[] = [];
  const scanned = scanAstroStyles(file, source, "spacing", analyzer);
  for (const block of scanned.css) {
    for (const issue of scanCss(file, block.css)) {
      issues.push({ ...issue, line: lineAt(source, block.offset) + issue.line - 1 });
    }
  }
  issues.push(...hitsToIssues(file, scanned.hits));
  return issues;
}

export function scanScript(
  file: string,
  source: string,
  _tsx = false,
  analyzer?: GuardrailAnalyzer,
): SpacingIssue[] {
  return hitsToIssues(file, scanScriptStyles(file, source, "spacing", analyzer));
}

function hitsToIssues(file: string, hits: ReturnType<typeof scanScriptStyles>): SpacingIssue[] {
  const issues: SpacingIssue[] = [];
  for (const hit of hits) {
    if (hit.property === "data-spacing-exempt") {
      issues.push({
        file,
        line: hit.line,
        property: hit.property,
        value: hit.value,
        message: "data-spacing-exempt must be before-demo",
      });
      continue;
    }
    if (hit.exempt === "before-demo") continue;
    if (hit.exempt === "unresolved" || hit.exempt === "invalid-before-demo") {
      issues.push({
        file,
        line: hit.line,
        property: "data-spacing-exempt",
        value: hit.exempt,
        message:
          hit.exempt === "unresolved"
            ? "data-spacing-exempt value could not be statically resolved"
            : 'data-spacing-exempt="before-demo" is allowed only under a top-level data-demo-panel="before"',
      });
      continue;
    }
    if (hit.exempt) {
      issues.push({
        file,
        line: hit.line,
        property: "data-spacing-exempt",
        value: hit.exempt,
        message: "data-spacing-exempt must be before-demo",
      });
      continue;
    }
    const property = normalizeSpacingProperty(hit.property);
    if (!property) {
      if (hit.property === "style") {
        issues.push({
          file,
          line: hit.line,
          property: hit.property,
          value: hit.value,
          message: "style must be a static object or string of spacing tokens",
        });
      }
      continue;
    }
    for (const raw of hit.value.split("|").map((part) => part.trim())) {
      const numeric = /^-?\d+(?:\.\d+)?$/.test(raw) ? Number(raw) : raw;
      const message =
        typeof numeric === "number"
          ? checkSpacingJsValue(property, numeric)
          : checkSpacingCssValue(property, raw);
      if (!message) continue;
      issues.push({
        file,
        line: hit.line,
        property,
        value: raw,
        message,
      });
    }
  }
  return issues;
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
