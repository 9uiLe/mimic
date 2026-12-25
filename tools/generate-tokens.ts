import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(import.meta.dir, "..");
const tokens = JSON.parse(readFileSync(join(root, "content/tokens/tokens.json"), "utf8")) as Record<
  string,
  Record<string, { $value: string }>
>;

const lines = [":root {"];
for (const [group, entries] of Object.entries(tokens)) {
  if (group.startsWith("$")) continue;
  for (const [name, token] of Object.entries(entries)) {
    lines.push(`  --${group}-${name}: ${token.$value};`);
  }
}
lines.push("}", "");

const out = join(root, "site/src/styles/tokens.css");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, lines.join("\n"));
console.log(`wrote ${out}`);
