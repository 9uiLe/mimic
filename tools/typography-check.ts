import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseTokens } from "../schema/tokens";
import { type GuardrailAnalyzer, getSharedAnalyzer } from "./ast-program";
import {
  lineAt,
  loadScanCorpus,
  scanAstroStyles,
  scanScriptStyles,
  stripCssCommentsPreservingLines,
} from "./ast-scan";
import { scanExemptSource } from "./exempt-scope";
import { generateTokens } from "./generate-tokens";
import { ROOT } from "./paths";
import {
  checkTypographyCssValue,
  DEMO_TYPE_TOKEN_PATTERN,
  isRecipeTypeToken,
  isTypographyExemptReason,
  isTypographyProperty,
  RECIPE_SPECIMEN_FILE,
  type TypographyIssue,
} from "./typography";

const SKIP_FILES = new Set([
  "tools/typography.ts",
  "tools/typography-check.ts",
  "tools/layout-compiler.ts",
  "tools/generate-tokens.ts",
  "tools/ast-scan.ts",
  "content/tokens/tokens.json",
  "schema/tokens.ts",
]);

export async function checkTypography(
  root = ROOT,
  analyzer?: GuardrailAnalyzer,
): Promise<TypographyIssue[]> {
  const shared = analyzer ?? (await getSharedAnalyzer(root));
  const issues: TypographyIssue[] = [];
  issues.push(...(await checkTypographyTokens(root)));
  issues.push(...(await checkUnifiedDemoTypography(root)));
  const files = await loadScanCorpus(root);
  for (const { file, rel, source } of files) {
    if (SKIP_FILES.has(rel)) continue;
    issues.push(...scanDemoTypeTokens(rel, source));
    if (file.endsWith(".css")) {
      issues.push(...scanCss(rel, source));
      issues.push(...scanRecipeSpecimenScope(rel, source));
    } else if (file.endsWith(".astro")) {
      issues.push(...scanAstro(rel, source, shared));
    } else {
      issues.push(...scanScript(rel, source, shared));
    }
    if (
      (file.endsWith(".tsx") || file.endsWith(".astro") || file.endsWith(".ts")) &&
      source.includes("data-typography-exempt")
    ) {
      for (const issue of scanExemptSource(rel, source, shared)) {
        if (issue.property !== "data-typography-exempt") continue;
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

export async function checkTypographyTokens(root = ROOT): Promise<TypographyIssue[]> {
  const raw = JSON.parse(
    await readFile(join(root, "content/tokens/tokens.json"), "utf8"),
  ) as unknown;
  const parsed = parseTokensSafe(raw);
  return parsed;
}

export async function checkUnifiedDemoTypography(root = ROOT): Promise<TypographyIssue[]> {
  const css = await generateTokens();
  const issues: TypographyIssue[] = [];
  if (DEMO_TYPE_TOKEN_PATTERN.test(css) || /\[data-demo-id\]\s*\{[^}]*--type-/.test(css)) {
    issues.push({
      file: "tools/generate-tokens.ts",
      line: 1,
      property: "tokens",
      value: "--type-demo-*",
      message:
        "generated tokens must not isolate a demo type baseline; demos use the page --type-* roles",
    });
  }
  const generateTokensSource = await readFile(join(root, "tools/generate-tokens.ts"), "utf8");
  if (
    DEMO_TYPE_TOKEN_PATTERN.test(generateTokensSource) ||
    generateTokensSource.includes("DEMO_TYPE_ROLE_SPECS") ||
    generateTokensSource.includes("[data-demo-id]")
  ) {
    issues.push({
      file: "tools/generate-tokens.ts",
      line: 1,
      property: "tokens",
      value: "demo-baseline",
      message:
        "generate-tokens.ts must not emit demo-specific type tokens or [data-demo-id] type overrides",
    });
  }
  return issues;
}

export function scanDemoTypeTokens(file: string, source: string): TypographyIssue[] {
  const issues: TypographyIssue[] = [];
  const stripped = stripCssCommentsPreservingLines(source);
  const pattern = /--type-demo-[a-z0-9-]+/g;
  for (const match of stripped.matchAll(pattern)) {
    issues.push({
      file,
      line: lineAt(source, match.index ?? 0),
      property: "font-size",
      value: match[0] ?? "--type-demo-*",
      message: "demo-specific --type-demo-* tokens are forbidden; use page --type-* roles",
    });
  }
  return issues;
}

export function scanRecipeSpecimenScope(file: string, source: string): TypographyIssue[] {
  if (file === RECIPE_SPECIMEN_FILE) return [];
  const issues: TypographyIssue[] = [];
  const stripped = stripCssCommentsPreservingLines(source);
  const declaration =
    /(?:^|[{;}])\s*(font-size|line-height|font-weight|letter-spacing|font)\s*:\s*([^;}{]+)/gi;
  for (const match of stripped.matchAll(declaration)) {
    const value = match[2]?.trim() ?? "";
    if (!isRecipeTypeToken(value)) continue;
    issues.push({
      file,
      line: lineAt(source, match.index ?? 0),
      property: match[1]?.toLowerCase() ?? "font-size",
      value,
      message:
        "recipe specimen type tokens are allowed only in content/themes/04-typography/styles.css",
    });
  }
  return issues;
}

function parseTokensSafe(raw: unknown): TypographyIssue[] {
  try {
    parseTokens(raw);
    return [];
  } catch (error) {
    return [
      {
        file: "content/tokens/tokens.json",
        line: 1,
        property: "tokens",
        value: "",
        message: error instanceof Error ? error.message : "tokens.json failed schema validation",
      },
    ];
  }
}

export function scanCss(file: string, source: string): TypographyIssue[] {
  const issues: TypographyIssue[] = [];
  const stripped = stripCssCommentsPreservingLines(source);
  const declaration =
    /(?:^|[{;}])\s*(font-size|line-height|font-weight|letter-spacing|font)\s*:\s*([^;}{]+)/gi;
  for (const match of stripped.matchAll(declaration)) {
    const propertyName = match[1]?.toLowerCase();
    const value = match[2];
    if (!propertyName || value === undefined) continue;
    const message = checkTypographyCssValue(propertyName, value);
    if (!message) continue;
    issues.push({
      file,
      line: lineAt(source, match.index ?? 0),
      property: propertyName,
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
): TypographyIssue[] {
  const issues: TypographyIssue[] = [];
  const scanned = scanAstroStyles(file, source, "typography", analyzer);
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
  analyzer?: GuardrailAnalyzer,
): TypographyIssue[] {
  return hitsToIssues(file, scanScriptStyles(file, source, "typography", analyzer));
}

function hitsToIssues(file: string, hits: ReturnType<typeof scanScriptStyles>): TypographyIssue[] {
  const issues: TypographyIssue[] = [];
  for (const hit of hits) {
    if (hit.property === "data-typography-exempt") {
      issues.push({
        file,
        line: hit.line,
        property: hit.property,
        value: hit.value,
        message: `data-typography-exempt must be one of before-demo, dynamic-type-demo, hierarchy-demo, typography-demo`,
      });
      continue;
    }
    if (hit.exempt === "unresolved" || hit.exempt === "invalid-before-demo") {
      issues.push({
        file,
        line: hit.line,
        property: "data-typography-exempt",
        value: hit.exempt,
        message:
          hit.exempt === "unresolved"
            ? "data-typography-exempt value could not be statically resolved"
            : 'data-typography-exempt="before-demo" is allowed only under a top-level data-demo-panel="before"',
      });
      continue;
    }
    if (hit.exempt) {
      if (!isTypographyExemptReason(hit.exempt)) {
        issues.push({
          file,
          line: hit.line,
          property: "data-typography-exempt",
          value: hit.exempt,
          message: `data-typography-exempt must be one of before-demo, dynamic-type-demo, hierarchy-demo, typography-demo`,
        });
      }
      continue;
    }
    if (hit.property === "style") {
      issues.push({
        file,
        line: hit.line,
        property: hit.property,
        value: hit.value,
        message: "style must be a static object or string of tokenized typography declarations",
      });
      continue;
    }
    for (const value of hit.value.split("|").map((part) => part.trim())) {
      const property = isTypographyProperty(hit.property) ? hit.property : hit.property;
      const cssValue =
        /^\d+(?:\.\d+)?$/.test(value) && property === "font-size" ? `${value}px` : value;
      const message = checkTypographyCssValue(property, cssValue);
      if (!message) continue;
      issues.push({
        file,
        line: hit.line,
        property,
        value,
        message,
      });
    }
  }
  return dedupe(issues);
}

function dedupe(issues: TypographyIssue[]): TypographyIssue[] {
  const seen = new Set<string>();
  const result: TypographyIssue[] = [];
  for (const issue of issues) {
    const key = `${issue.file}:${issue.line}:${issue.property}:${issue.value}:${issue.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(issue);
  }
  return result;
}

if (import.meta.main) {
  const issues = await checkTypography();
  if (issues.length) {
    for (const issue of issues) {
      console.error(
        `${issue.file}:${issue.line} ${issue.message} (${issue.property}: ${issue.value})`,
      );
    }
    process.exit(1);
  }
  console.log("typography check passed");
}
