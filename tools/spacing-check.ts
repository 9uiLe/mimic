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
import { ROOT } from "./paths";
import {
  checkSpacingCssValue,
  checkSpacingJsValue,
  isGapProperty,
  isMarginProperty,
  normalizeSpacingProperty,
  type SpacingIssue,
  splitCssValues,
} from "./spacing";

const SKIP_FILES = new Set([
  "tools/spacing.ts",
  "tools/spacing-check.ts",
  "tools/layout-compiler.ts",
  "tools/ast-scan.ts",
  "schema/tokens.ts",
]);

export type RoleTargets = {
  couplingClasses: Set<string>;
  couplingIds: Set<string>;
  insetClasses: Set<string>;
  insetIds: Set<string>;
};

export function collectRoleTargetsFromSources(
  files: ReadonlyArray<{ rel: string; source: string }>,
): RoleTargets {
  const couplingClasses = new Set<string>();
  const couplingIds = new Set<string>();
  const insetClasses = new Set<string>();
  const insetIds = new Set<string>();
  const tagRe = /<[a-zA-Z][a-zA-Z0-9-]*\b([^<>]*?)>/g;

  for (const { rel, source } of files) {
    if (!rel.startsWith("site/src/")) continue;
    if (!rel.endsWith(".astro") && !rel.endsWith(".tsx")) continue;
    for (const match of source.matchAll(tagRe)) {
      const attrs = match[1] ?? "";
      const hasCoupling = /\bdata-coupling=/.test(attrs);
      const hasInset = /\bdata-inset=/.test(attrs);
      if (!hasCoupling && !hasInset) continue;
      const classes: string[] = [];
      const classMatch = /\b(?:class|className)=["']([^"']+)["']/.exec(attrs);
      if (classMatch?.[1]) classes.push(...classMatch[1].trim().split(/\s+/));
      const classListMatch = /\bclass:list=\{\[([^\]]+)\]\}/.exec(attrs);
      if (classListMatch?.[1]) {
        for (const sm of classListMatch[1].matchAll(/["']([a-zA-Z0-9_-]+)["']/g)) {
          if (sm[1]) classes.push(sm[1]);
        }
      }
      const idMatch = /\bid=["']([a-zA-Z0-9_-]+)["']/.exec(attrs);
      for (const cls of classes) {
        if (hasCoupling) couplingClasses.add(cls);
        if (hasInset) insetClasses.add(cls);
      }
      if (idMatch?.[1]) {
        if (hasCoupling) couplingIds.add(idMatch[1]);
        if (hasInset) insetIds.add(idMatch[1]);
      }
    }
  }

  return { couplingClasses, couplingIds, insetClasses, insetIds };
}

export async function checkSpacing(
  root = ROOT,
  analyzer?: GuardrailAnalyzer,
): Promise<SpacingIssue[]> {
  const shared = analyzer ?? (await getSharedAnalyzer(root));
  const issues: SpacingIssue[] = [];
  issues.push(...(await checkSpacingTokens(root)));
  const files = await loadScanCorpus(root);
  const roleTargets = collectRoleTargetsFromSources(files);
  for (const { file, rel, source } of files) {
    if (SKIP_FILES.has(rel)) continue;
    if (file.endsWith(".css")) {
      issues.push(...scanCss(rel, source, roleTargets));
    } else if (file.endsWith(".astro")) {
      issues.push(...scanAstro(rel, source, shared, roleTargets));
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

type CssRuleBlock = { selector: string; body: string; bodyOffset: number; media: string[] };

function extractCssRuleBlocks(css: string, baseOffset = 0, media: string[] = []): CssRuleBlock[] {
  const blocks: CssRuleBlock[] = [];
  let cursor = 0;
  const len = css.length;
  while (cursor < len) {
    const open = css.indexOf("{", cursor);
    if (open === -1) break;
    const header = css.slice(cursor, open).trim();
    let depth = 1;
    let pos = open + 1;
    while (pos < len && depth > 0) {
      if (css[pos] === "{") depth += 1;
      else if (css[pos] === "}") depth -= 1;
      pos += 1;
    }
    const body = css.slice(open + 1, pos - 1);
    const bodyOffset = baseOffset + open + 1;
    if (header.startsWith("@")) {
      if (/^@(?:media|supports|layer|container|scope)\b/i.test(header)) {
        const nextMedia = /^@media\b/i.test(header)
          ? [...media, header.replace(/\s+/g, " ").trim()]
          : media;
        blocks.push(...extractCssRuleBlocks(body, bodyOffset, nextMedia));
      }
    } else if (header) {
      blocks.push({ selector: header, body, bodyOffset, media });
    }
    cursor = pos;
  }
  return blocks;
}

function isZeroOrAutoOnly(rawValue: string): boolean {
  const cleaned = rawValue.replace(/\s*!important\s*$/i, "").trim();
  const tokens = splitCssValues(cleaned);
  if (tokens.length === 0) return false;
  return tokens.every((token) => /^(?:0(?:\.0+)?(?:px|rem|em)?|auto)$/i.test(token));
}

function isDemoScopedSelector(selector: string): boolean {
  return selector
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .every((part) => part.includes("[data-demo-id]"));
}

function isNonDemoCssFile(file: string): boolean {
  return (
    !file.startsWith("content/themes/") &&
    file !== "site/src/styles/crap.css" &&
    file !== "site/src/styles/tokens.css"
  );
}

function selectorSubject(selector: string): string {
  let depth = 0;
  let lastCombinator = -1;
  for (let i = 0; i < selector.length; i += 1) {
    const ch = selector[i];
    if (ch === "(" || ch === "[") depth += 1;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0 && (ch === " " || ch === ">" || ch === "+" || ch === "~")) {
      lastCombinator = i;
    }
  }
  return selector.slice(lastCombinator + 1).trim();
}

export type ClassGapAllowance = {
  readonly value: string;
  readonly media?: string;
};

export const CLASS_GAP_ALLOWLIST: Readonly<Record<string, ClassGapAllowance>> = {
  ".theme-layout": { value: "var(--space-32)" },
  ".toggle": { value: "var(--space-8)" },
  ".hub-pillars > summary": { value: "var(--space-8)" },
  ".hub-aux a": { value: "var(--space-4)" },
  ".ref-group-summary": { value: "var(--space-8)" },
  ".role-badge": { value: "var(--space-8)" },
  ".status-badge": { value: "var(--space-8)" },
  ".eng-table": { value: "var(--space-8)", media: "max-width: 640px" },
  ".eng-table tbody": { value: "var(--space-8)", media: "max-width: 640px" },
  ".eng-table tbody tr": { value: "var(--space-8)", media: "max-width: 640px" },
  ".eng-table tbody td": { value: "var(--space-4)", media: "max-width: 640px" },
};

function isAllowlistedClassGap(
  selector: string,
  rawValue: string,
  media: readonly string[],
): boolean {
  const entry = CLASS_GAP_ALLOWLIST[selector.replace(/\s+/g, " ").trim()];
  if (!entry) return false;
  const normalizedVal = rawValue.replace(/\s*!important\s*$/i, "").trim();
  if (normalizedVal !== entry.value) return false;
  const requiredMedia = entry.media;
  if (requiredMedia && !media.some((m) => m.includes(requiredMedia))) return false;
  return true;
}

function isSiteCssFile(file: string): boolean {
  return (
    file.startsWith("site/src/") &&
    file !== "site/src/styles/crap.css" &&
    file !== "site/src/styles/tokens.css"
  );
}

function isNonDemoScriptFile(file: string): boolean {
  return !file.startsWith("content/themes/");
}

function isJf03GridException(selector: string, body: string): boolean {
  const normalized = selector.replace(/\s+/g, " ").trim();
  return (
    normalized === '.ref-index.ref-index-links[data-layout="row"]' &&
    /(?:^|;)\s*display\s*:\s*grid\b/i.test(body)
  );
}

export function scanCss(file: string, source: string, roleTargets?: RoleTargets): SpacingIssue[] {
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

  if (isNonDemoCssFile(file)) {
    const declRe =
      /(?:^|;)\s*(padding(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|gap|row-gap|column-gap|grid-gap|grid-row-gap|grid-column-gap)\s*:\s*([^;}{]+)/gi;
    for (const block of extractCssRuleBlocks(stripped)) {
      if (isDemoScopedSelector(block.selector)) continue;
      const parts = block.selector
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part && !part.includes("[data-demo-id]"));
      const targetsCoupling = parts.some((part) => {
        if (isJf03GridException(part, block.body)) return false;
        const subj = selectorSubject(part);
        if (/\[data-coupling\b/.test(subj)) return true;
        if (!roleTargets) return false;
        for (const m of subj.matchAll(/\.([a-zA-Z0-9_-]+)/g)) {
          if (m[1] && roleTargets.couplingClasses.has(m[1])) return true;
        }
        for (const m of subj.matchAll(/#([a-zA-Z0-9_-]+)/g)) {
          if (m[1] && roleTargets.couplingIds.has(m[1])) return true;
        }
        return false;
      });
      const targetsInset = parts.some((part) => {
        const subj = selectorSubject(part);
        if (/\[data-inset\b/.test(subj)) return true;
        if (!roleTargets) return false;
        for (const m of subj.matchAll(/\.([a-zA-Z0-9_-]+)/g)) {
          if (m[1] && roleTargets.insetClasses.has(m[1])) return true;
        }
        for (const m of subj.matchAll(/#([a-zA-Z0-9_-]+)/g)) {
          if (m[1] && roleTargets.insetIds.has(m[1])) return true;
        }
        return false;
      });
      for (const match of block.body.matchAll(declRe)) {
        const propName = match[1];
        const rawValue = match[2];
        if (!propName || rawValue === undefined) continue;
        const property = normalizeSpacingProperty(propName);
        if (!property) continue;
        const line = lineAt(source, block.bodyOffset + (match.index ?? 0));

        // Rule 1: Non-demo margin must be 0 or auto only.
        if (isMarginProperty(property) && !isZeroOrAutoOnly(rawValue)) {
          issues.push({
            file,
            line,
            property,
            value: rawValue.trim(),
            message: `Rule 1: non-demo margin must be 0 or auto (found on ${block.selector.replace(/\s+/g, " ")})`,
          });
        }

        // Rule 4: Do not override data-coupling / data-inset role values per page/selector.
        if (targetsCoupling && isGapProperty(property)) {
          issues.push({
            file,
            line,
            property,
            value: rawValue.trim(),
            message: `Rule 4: do not override data-coupling gap via CSS (${block.selector.replace(/\s+/g, " ")})`,
          });
        } else if (
          isSiteCssFile(file) &&
          isGapProperty(property) &&
          !isZeroOrAutoOnly(rawValue) &&
          parts.some((part) => {
            if (isJf03GridException(part, block.body)) return false;
            return !isAllowlistedClassGap(part, rawValue, block.media);
          })
        ) {
          issues.push({
            file,
            line,
            property,
            value: rawValue.trim(),
            message: `Rule 4: non-demo CSS must not declare ${property} on a class without data-coupling (${block.selector.replace(/\s+/g, " ")})`,
          });
        }
        if (targetsInset && property.startsWith("padding")) {
          issues.push({
            file,
            line,
            property,
            value: rawValue.trim(),
            message: `Rule 4: do not override data-inset padding via CSS (${block.selector.replace(/\s+/g, " ")})`,
          });
        }
      }
    }
  }

  return issues;
}

export function scanAstro(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
  roleTargets?: RoleTargets,
): SpacingIssue[] {
  const issues: SpacingIssue[] = [];
  const scanned = scanAstroStyles(file, source, "spacing", analyzer);
  for (const block of scanned.css) {
    for (const issue of scanCss(file, block.css, roleTargets)) {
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
      const scaleMessage =
        typeof numeric === "number"
          ? checkSpacingJsValue(property, numeric)
          : checkSpacingCssValue(property, raw);
      if (scaleMessage) {
        issues.push({
          file,
          line: hit.line,
          property,
          value: raw,
          message: scaleMessage,
        });
        continue;
      }
      if (isNonDemoScriptFile(file) && isMarginProperty(property) && !isZeroOrAutoOnly(raw)) {
        issues.push({
          file,
          line: hit.line,
          property,
          value: raw,
          message: "Rule 1: non-demo inline/script margin must be 0 or auto",
        });
      }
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
