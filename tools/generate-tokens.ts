import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  COLOR_TOKEN_NAMES,
  type ColorModeTokens,
  type DesignTokens,
  parseOklch,
  parseTokens,
} from "../schema/tokens";
import { ROOT } from "./paths";
import {
  COMPACT_TYPE_SIZE_PX,
  DEMO_COMPACT_TYPE_SIZE_PX,
  DEMO_MOBILE_BODY1_SIZE_PX,
  DEMO_MOBILE_H1_SIZE_PX,
  DEMO_MOBILE_H2_SIZE_PX,
  DEMO_TYPE_ROLE_SPECS,
  MOBILE_BODY1_SIZE_PX,
  MOBILE_H1_SIZE_PX,
  MOBILE_H2_SIZE_PX,
  MOBILE_TYPE_MAX_WIDTH_PX,
  TYPE_ROLES,
} from "./typography";

type TokenLeaf = {
  $value: unknown;
};

function isTokenLeaf(node: unknown): node is TokenLeaf {
  return Boolean(node && typeof node === "object" && "$value" in node);
}

function flatten(node: unknown, prefix: string[] = []): Array<[string, string]> {
  if (isTokenLeaf(node)) {
    const value = node.$value;
    const cssValue = Array.isArray(value) ? value.join(", ") : String(value);
    return [[prefix.join("-"), cssValue]];
  }
  if (!node || typeof node !== "object") return [];
  const entries: Array<[string, string]> = [];
  for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
    if (key.startsWith("$")) continue;
    entries.push(...flatten(child, [...prefix, key]));
  }
  return entries;
}

function cssVars(entries: Array<[string, string]>, indent = "  "): string {
  return entries.map(([name, value]) => `${indent}--${name}: ${value};`).join("\n");
}

function formatOklch(value: string): string {
  const parsed = parseOklch(value);
  if (!parsed) return value;
  return `oklch(${parsed.l} ${parsed.c} ${parsed.h})`;
}

function colorVars(colors: ColorModeTokens, indent = "  "): string {
  return COLOR_TOKEN_NAMES.map(
    (name) => `${indent}--color-${name}: ${formatOklch(colors[name].$value)};`,
  ).join("\n");
}

function demoTypeVars(): string {
  const lines: string[] = [];
  for (const role of TYPE_ROLES) {
    const spec = DEMO_TYPE_ROLE_SPECS[role];
    lines.push(`  --type-${role}-size: ${spec.sizePx}px;`);
    lines.push(`  --type-${role}-leading: ${spec.leading};`);
    lines.push(`  --type-${role}-weight: ${spec.weight};`);
    lines.push(`  --type-${role}-tracking: ${spec.tracking};`);
  }
  lines.push(`  --type-compact-size: ${DEMO_COMPACT_TYPE_SIZE_PX}px;`);
  return lines.join("\n");
}

function sharedVars(tokens: DesignTokens): string {
  return [
    cssVars(
      flatten({
        font: tokens.font,
        type: tokens.type,
        measure: tokens.measure,
        space: tokens.space,
        radius: tokens.radius,
        duration: tokens.duration,
      }),
    ),
    `  --type-compact-size: ${COMPACT_TYPE_SIZE_PX}px;`,
    "  --type-demo-heading-size: 24px;",
    "  --type-demo-heading-leading: 30px;",
    "  --type-demo-intro-size: 16px;",
    "  --type-demo-intro-leading: 24px;",
    "  --type-demo-tab-size: 13px;",
    "  --type-demo-tab-leading: 18px;",
    "  --type-demo-tab-weight: 400;",
    "  --type-demo-tab-selected-weight: 500;",
    "  --type-demo-cta-size: 15px;",
    "  --type-demo-cta-leading: 21px;",
    "  --type-demo-cta-weight: 600;",
    "  --type-demo-toggle-size: 14px;",
    "  --type-demo-toggle-leading: 21px;",
    "  --type-recipe-size-sm: 13px;",
    "  --type-recipe-size-md: 16px;",
    "  --type-recipe-size-lg: 19px;",
    "  --type-recipe-leading-tight: 1.2;",
    "  --type-recipe-leading-loose: 1.75;",
    "  --type-recipe-tracking-tight: -0.04em;",
    "  --type-recipe-tracking-normal: 0.02em;",
    "  --type-recipe-tracking-wide: 0.12em;",
    "  --demo-preview-inset: 20px;",
    "  --radius-cta: 8px;",
  ].join("\n");
}

export function renderTokensCss(tokens: DesignTokens): string {
  const light = `${colorVars(tokens.color.light)}\n  color-scheme: light;`;
  const dark = `${colorVars(tokens.color.dark)}\n  color-scheme: dark;`;
  return [
    ":root {",
    sharedVars(tokens),
    light,
    "}",
    "",
    "@media (prefers-color-scheme: dark) {",
    '  :root:not([data-color-mode="light"]) {',
    colorVars(tokens.color.dark, "    "),
    "    color-scheme: dark;",
    "  }",
    "}",
    "",
    ':root[data-color-mode="light"] {',
    light,
    "}",
    "",
    ':root[data-color-mode="dark"] {',
    dark,
    "}",
    "",
    "[data-demo-id] {",
    demoTypeVars(),
    "}",
    "",
    `@media (max-width: ${MOBILE_TYPE_MAX_WIDTH_PX}px) {`,
    "  :root {",
    `    --type-h1-size: ${MOBILE_H1_SIZE_PX}px;`,
    `    --type-h2-size: ${MOBILE_H2_SIZE_PX}px;`,
    `    --type-body-1-size: ${MOBILE_BODY1_SIZE_PX}px;`,
    "  }",
    "  [data-demo-id] {",
    `    --type-h1-size: ${DEMO_MOBILE_H1_SIZE_PX}px;`,
    `    --type-h2-size: ${DEMO_MOBILE_H2_SIZE_PX}px;`,
    `    --type-body-1-size: ${DEMO_MOBILE_BODY1_SIZE_PX}px;`,
    "  }",
    "}",
    "",
  ].join("\n");
}

export async function generateTokens(): Promise<string> {
  const parsed = parseTokens(
    JSON.parse(await readFile(join(ROOT, "content/tokens/tokens.json"), "utf8")) as unknown,
  );
  return renderTokensCss(parsed);
}

export async function writeTokens(): Promise<string> {
  const css = await generateTokens();
  const out = join(ROOT, "site/src/styles/tokens.css");
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, css);
  return css;
}

if (import.meta.main) {
  await writeTokens();
}
