import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { ROOT } from "./paths";
import {
  BODY1_LEADING_MAX,
  BODY1_LEADING_MIN,
  checkTypographyCssValue,
  MEASURE_BODY_EM,
  MEASURE_BODY_MAX_EM,
  MIN_TYPE_SIZE_PX,
  TYPE_ROLE_SPECS,
  TYPE_ROLES,
  type TypographyIssue,
} from "./typography";

const SCAN_ROOTS = ["site/src", "content", "tools"];
const SCAN_EXTENSIONS = new Set([".css", ".astro", ".ts", ".tsx"]);
const SKIP_FILES = new Set([
  "tools/typography.ts",
  "tools/typography-check.ts",
  "tools/layout-compiler.ts",
  "tools/generate-tokens.ts",
  "content/tokens/tokens.json",
]);

const TYPE_PROPERTIES = [
  "font-size",
  "line-height",
  "font-weight",
  "letter-spacing",
  "font",
] as const;

export async function checkTypography(root = ROOT): Promise<TypographyIssue[]> {
  const issues: TypographyIssue[] = [];
  issues.push(...(await checkTypographyTokens(root)));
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
      issues.push(...scanScript(rel, source));
    }
  }
  return issues;
}

export async function checkTypographyTokens(root = ROOT): Promise<TypographyIssue[]> {
  const issues: TypographyIssue[] = [];
  const tokenPath = join(root, "content/tokens/tokens.json");
  const raw = JSON.parse(await readFile(tokenPath, "utf8")) as {
    type?: Record<
      string,
      {
        size?: { $value?: unknown };
        leading?: { $value?: unknown };
        weight?: { $value?: unknown };
        tracking?: { $value?: unknown };
      }
    >;
    measure?: { body?: { $value?: unknown } };
  };
  const type = raw.type ?? {};
  const keys = Object.keys(type).sort();
  const expected = [...TYPE_ROLES].sort();
  if (keys.join(",") !== expected.join(",")) {
    issues.push({
      file: "content/tokens/tokens.json",
      line: 1,
      property: "type",
      value: keys.join(", "),
      message: `type tokens must be exactly ${TYPE_ROLES.join(", ")}`,
    });
  }

  const sizes: number[] = [];
  for (const role of TYPE_ROLES) {
    const spec = TYPE_ROLE_SPECS[role];
    const node = type[role];
    const size = String(node?.size?.$value ?? "");
    const leading = Number(node?.leading?.$value);
    const weight = Number(node?.weight?.$value);
    const tracking = String(node?.tracking?.$value ?? "");
    if (size !== `${spec.sizePx}px`) {
      issues.push(tokenIssue(`type.${role}.size`, size, `${spec.sizePx}px`));
    }
    if (leading !== spec.leading) {
      issues.push(
        tokenIssue(
          `type.${role}.leading`,
          String(node?.leading?.$value ?? ""),
          String(spec.leading),
        ),
      );
    }
    if (weight !== spec.weight) {
      issues.push(
        tokenIssue(`type.${role}.weight`, String(node?.weight?.$value ?? ""), String(spec.weight)),
      );
    }
    if (tracking !== spec.tracking) {
      issues.push(tokenIssue(`type.${role}.tracking`, tracking, spec.tracking));
    }
    const sizePx = Number.parseFloat(size);
    if (Number.isFinite(sizePx)) sizes.push(sizePx);
    if (Number.isFinite(sizePx) && sizePx < MIN_TYPE_SIZE_PX) {
      issues.push({
        file: "content/tokens/tokens.json",
        line: 1,
        property: `type.${role}.size`,
        value: size,
        message: `minimum type size must be >= ${MIN_TYPE_SIZE_PX}px`,
      });
    }
  }

  if (sizes.length === TYPE_ROLES.length) {
    for (let i = 0; i < sizes.length - 1; i += 1) {
      const current = sizes[i] ?? 0;
      const next = sizes[i + 1] ?? 0;
      if (!(current > next)) {
        issues.push({
          file: "content/tokens/tokens.json",
          line: 1,
          property: "type",
          value: sizes.join(" > "),
          message: "type sizes must keep h1 > h2 > body-1 > body-2",
        });
        break;
      }
    }
  }

  const body1Leading = Number(type["body-1"]?.leading?.$value);
  if (!(body1Leading >= BODY1_LEADING_MIN && body1Leading <= BODY1_LEADING_MAX)) {
    issues.push({
      file: "content/tokens/tokens.json",
      line: 1,
      property: "type.body-1.leading",
      value: String(type["body-1"]?.leading?.$value ?? ""),
      message: `body-1 line-height must be in [${BODY1_LEADING_MIN}, ${BODY1_LEADING_MAX}]`,
    });
  }

  const measure = String(raw.measure?.body?.$value ?? "");
  const measureEm = Number.parseFloat(measure);
  if (measure !== `${MEASURE_BODY_EM}em`) {
    issues.push(tokenIssue("measure.body", measure, `${MEASURE_BODY_EM}em`));
  }
  if (Number.isFinite(measureEm) && measureEm > MEASURE_BODY_MAX_EM) {
    issues.push({
      file: "content/tokens/tokens.json",
      line: 1,
      property: "measure.body",
      value: measure,
      message: `max-measure must be <= ${MEASURE_BODY_MAX_EM}em`,
    });
  }

  return issues;
}

function tokenIssue(property: string, value: string, expected: string): TypographyIssue {
  return {
    file: "content/tokens/tokens.json",
    line: 1,
    property,
    value,
    message: `${property} must be ${expected}`,
  };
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

export function scanCss(file: string, source: string): TypographyIssue[] {
  const issues: TypographyIssue[] = [];
  const stripped = stripCssComments(source);
  const declaration =
    /(?:^|[{;}])\s*(font-size|line-height|font-weight|letter-spacing|font)\s*:\s*([^;}{]+)/gi;
  for (const match of stripped.matchAll(declaration)) {
    const propertyName = match[1]?.toLowerCase();
    const value = match[2];
    if (!propertyName || value === undefined) continue;
    if (!TYPE_PROPERTIES.includes(propertyName as (typeof TYPE_PROPERTIES)[number])) continue;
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

export function scanAstro(file: string, source: string): TypographyIssue[] {
  const issues: TypographyIssue[] = [];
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

export function scanScript(file: string, source: string): TypographyIssue[] {
  const issues: TypographyIssue[] = [];
  const allowBeforeDemo = /data-typography-exempt=["']before-demo["']/.test(source);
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
    /(?:^|[,{;\s])(fontSize|lineHeight|fontWeight|letterSpacing|font)\s*:\s*([^,\n}]+)/g;
  for (const match of stripped.matchAll(assignment)) {
    const propertyName = match[1];
    const raw = match[2];
    if (!propertyName || raw === undefined) continue;
    const property = camelToCss(propertyName);
    issues.push(...checkJsTypographyExpression(file, source, property, raw, match.index ?? 0));
  }

  const svgSize = /\sfontSize\s*=\s*(["'{])([^"'{}]+)\1/g;
  for (const match of stripped.matchAll(svgSize)) {
    const value = match[2] ?? "";
    const message = checkTypographyCssValue(
      "font-size",
      value.includes("px") ? value : `${value}px`,
    );
    if (!message) continue;
    issues.push({
      file,
      line: lineAt(source, match.index ?? 0),
      property: "font-size",
      value,
      message,
    });
  }

  const strings = /(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
  for (const match of stripped.matchAll(strings)) {
    const text = match[2] ?? "";
    if (!looksLikeCssTypography(text)) continue;
    issues.push(
      ...scanCss(file, text).map((issue) => ({
        ...issue,
        line: lineAt(source, match.index ?? 0),
      })),
    );
  }

  const filtered = allowBeforeDemo
    ? issues.filter((issue) => !isBeforeDemoContext(source, issue.line))
    : issues;
  return dedupe(filtered);
}

function isBeforeDemoContext(source: string, line: number): boolean {
  const lines = source.split("\n");
  const start = Math.max(0, line - 12);
  const end = Math.min(lines.length, line + 4);
  const window = lines.slice(start, end).join("\n");
  return (
    window.includes("before-demo") ||
    window.includes('panel === "before"') ||
    window.includes("showBefore") ||
    window.includes("!showZones") ||
    window.includes('mode === "before"')
  );
}

function checkJsTypographyExpression(
  file: string,
  source: string,
  property: string,
  raw: string,
  index: number,
): TypographyIssue[] {
  const line = lineAt(source, index);
  const expression = raw.trim().replace(/,$/, "");
  if (!expression || expression === "undefined" || expression === "null") return [];

  const ternary = /^([\s\S]+?)\?([\s\S]+):([\s\S]+)$/.exec(expression);
  if (ternary?.[2] !== undefined && ternary[3] !== undefined) {
    return [
      ...checkJsTypographyExpression(file, source, property, ternary[2], index),
      ...checkJsTypographyExpression(file, source, property, ternary[3], index),
    ];
  }

  const stringLiteral = /^(["'`])([\s\S]*)\1$/.exec(expression);
  if (stringLiteral?.[2] !== undefined) {
    const message = checkTypographyCssValue(property, stringLiteral[2]);
    return message ? [{ file, line, property, value: stringLiteral[2], message }] : [];
  }

  if (/^-?\d+(?:\.\d+)?$/.test(expression)) {
    const message = checkTypographyCssValue(property, expression);
    return message ? [{ file, line, property, value: expression, message }] : [];
  }

  const cssCandidate = expression.replace(/;+\s*$/, "");
  if (checkTypographyCssValue(property, cssCandidate) === null) {
    return [];
  }

  return [
    {
      file,
      line,
      property,
      value: expression,
      message: `${property} must be a --type-* token or inherit`,
    },
  ];
}

function camelToCss(property: string): string {
  if (property === "fontSize") return "font-size";
  if (property === "lineHeight") return "line-height";
  if (property === "fontWeight") return "font-weight";
  if (property === "letterSpacing") return "letter-spacing";
  return property;
}

function looksLikeCssTypography(text: string): boolean {
  return /(?:^|[{\s;])(?:font-size|line-height|font-weight|letter-spacing|font)\s*:/i.test(text);
}

function stripJsComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function stripCssComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "));
}

function lineAt(source: string, index: number): number {
  return source.slice(0, Math.max(0, index)).split("\n").length;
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
