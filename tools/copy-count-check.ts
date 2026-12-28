import type { Dirent } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { ROOT } from "./paths";

export type CopyCountIssue = {
  file: string;
  line: number;
  message: string;
};

const SCAN_ROOTS = [
  "site/src/pages",
  "site/src/components",
  "site/src/layouts",
  "content/curriculum.ts",
  "content/taxonomy.ts",
  "tools/generate-agent.ts",
] as const;

const SCAN_EXTS = new Set([".astro", ".ts", ".md"]);

const PATTERNS: ReadonlyArray<{ re: RegExp; message: string }> = [
  {
    re: /全\s*(?:\$\{|\{|\d)/,
    message: "page copy must not state a 全N collection count",
  },
  {
    re: /\$\{[^}]*\.length\}[^.\n]{0,40}(?:テーマ|カテゴリ)/,
    message: "page copy must not interpolate a collection length into テーマ/カテゴリ prose",
  },
  {
    re: /\{[^{}\n]*\.length\}[^.\n]{0,40}(?:テーマ|カテゴリ|ルール)/,
    message: "page copy must not interpolate a collection length into テーマ/カテゴリ/ルール prose",
  },
  {
    re: /\d+\s*(?:テーマ|カテゴリ)/,
    message: "page copy must not hardcode a theme or category count",
  },
  {
    re: /\$\{[^}]*\.length\}\s*terms/,
    message: "agent copy must not interpolate a collection length into terms prose",
  },
];

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

export function scanCopyCounts(file: string, source: string): CopyCountIssue[] {
  const issues: CopyCountIssue[] = [];
  for (const pattern of PATTERNS) {
    const re = new RegExp(
      pattern.re.source,
      pattern.re.flags.includes("g") ? pattern.re.flags : `${pattern.re.flags}g`,
    );
    for (const match of source.matchAll(re)) {
      issues.push({
        file,
        line: lineAt(source, match.index ?? 0),
        message: `${pattern.message}: ${match[0]}`,
      });
    }
  }
  return issues;
}

async function listScanFiles(root: string, target: string): Promise<string[]> {
  const full = join(root, target);
  try {
    await readFile(full, "utf8");
    return SCAN_EXTS.has(extname(full)) ? [full] : [];
  } catch {
    // Directory or missing path.
  }

  const files: string[] = [];
  let entries: Dirent[];
  try {
    entries = await readdir(full, { withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    const child = join(target, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listScanFiles(root, child)));
    } else if (SCAN_EXTS.has(extname(entry.name))) {
      files.push(join(root, child));
    }
  }
  return files;
}

export async function checkCopyCounts(root = ROOT): Promise<CopyCountIssue[]> {
  const issues: CopyCountIssue[] = [];
  for (const target of SCAN_ROOTS) {
    for (const file of await listScanFiles(root, target)) {
      const source = await readFile(file, "utf8");
      issues.push(...scanCopyCounts(relative(root, file), source));
    }
  }
  return issues;
}

if (import.meta.main) {
  const issues = await checkCopyCounts();
  if (issues.length) {
    for (const issue of issues) console.error(`${issue.file}:${issue.line} ${issue.message}`);
    process.exit(1);
  }
  console.log("copy count check passed");
}
