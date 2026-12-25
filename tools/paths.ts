import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function findRoot(start: string): string {
  let current = start;
  for (let i = 0; i < 8; i += 1) {
    if (existsSync(join(current, "flake.nix")) && existsSync(join(current, "content"))) {
      return current;
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return process.cwd();
}

export const ROOT = findRoot(dirname(fileURLToPath(import.meta.url)));
export const CONTENT = join(ROOT, "content");
export const SITE = join(ROOT, "site");
export const DIST = join(SITE, "dist");
export const AGENT_OUT = join(DIST, "agent");
