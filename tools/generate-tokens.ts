import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { parseTokens } from "../schema/tokens";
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

export async function generateTokens(): Promise<string> {
  const parsed = parseTokens(
    JSON.parse(await readFile(join(ROOT, "content/tokens/tokens.json"), "utf8")) as unknown,
  );
  const vars = flatten(parsed as unknown as TokenNode)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n");
  return `:root {\n${vars}\n}\n`;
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
