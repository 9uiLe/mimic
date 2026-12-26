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

type TokenNode = {
  $type?: string;
  $value?: unknown;
  [key: string]: unknown;
};

function flatten(node: TokenNode, prefix: string[] = []): Array<[string, string]> {
  if (node && typeof node === "object" && "$value" in node) {
    const value = node.$value;
    const cssValue = Array.isArray(value) ? value.join(", ") : String(value);
    return [[prefix.join("-"), cssValue]];
  }
  const entries: Array<[string, string]> = [];
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    entries.push(...flatten(child as TokenNode, [...prefix, key]));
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

function sharedVars(tokens: DesignTokens): string {
  return cssVars(
    flatten({
      font: tokens.font,
      type: tokens.type,
      measure: tokens.measure,
      space: tokens.space,
      radius: tokens.radius,
      duration: tokens.duration,
    } as unknown as TokenNode),
  );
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
    '  :root:not([data-theme="light"]) {',
    colorVars(tokens.color.dark, "    "),
    "    color-scheme: dark;",
    "  }",
    "}",
    "",
    '[data-theme="light"] {',
    light,
    "}",
    "",
    '[data-theme="dark"] {',
    dark,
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
