import { readFile } from "node:fs/promises";
import { relative } from "node:path";
import { lineAt, listScanFiles, stripCssCommentsPreservingLines } from "./ast-scan";
import { ROOT } from "./paths";

export type MotionIssue = { file: string; line: number; message: string };

const DURATION_PROP =
  /(?:transition-duration|animation-duration|transition|animation)\s*:\s*([^;}{]+)/gi;
const RAW_DURATION = /(?<![\w-])\d*\.?\d+m?s\b/i;
const TOKEN_DURATION = /var\(--duration-(?:fast|slow)\)/;

export async function checkMotion(root = ROOT): Promise<MotionIssue[]> {
  const issues: MotionIssue[] = [];
  const files = await listScanFiles(root);
  for (const file of files) {
    if (!file.endsWith(".css")) continue;
    const rel = relative(root, file);
    if (rel === "site/src/styles/tokens.css" || rel === "site/src/styles/crap.css") continue;
    const source = stripCssCommentsPreservingLines(await readFile(file, "utf8"));
    issues.push(...scanMotionCss(rel, source));
  }
  return issues;
}

export function scanMotionCss(file: string, source: string): MotionIssue[] {
  const issues: MotionIssue[] = [];
  const reduceRanges = mediaRanges(source, /prefers-reduced-motion\s*:\s*reduce/);
  for (const match of source.matchAll(DURATION_PROP)) {
    const value = match[1]?.trim() ?? "";
    const index = match.index ?? 0;
    if (inRanges(index, reduceRanges)) continue;
    if (!RAW_DURATION.test(value)) continue;
    if (TOKEN_DURATION.test(value) && !RAW_DURATION.test(value.replace(TOKEN_DURATION, ""))) {
      continue;
    }
    issues.push({
      file,
      line: lineAt(source, index),
      message: `raw motion duration "${value}" must use var(--duration-fast) or var(--duration-slow)`,
    });
  }
  return issues;
}

function mediaRanges(source: string, query: RegExp): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  const media = /@media([^{]+)\{/g;
  for (const match of source.matchAll(media)) {
    if (!query.test(match[1] ?? "")) continue;
    const start = (match.index ?? 0) + match[0].length;
    ranges.push([start, matchingBrace(source, start - 1)]);
  }
  return ranges;
}

function matchingBrace(source: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    if (source[i] === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return source.length;
}

function inRanges(index: number, ranges: Array<[number, number]>): boolean {
  return ranges.some(([start, end]) => index >= start && index <= end);
}
