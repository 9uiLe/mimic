import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import {
  COLOR_MODES,
  COLOR_TOKEN_NAMES,
  type ColorMode,
  type ColorTokenName,
  contrastRatio,
  type DesignTokens,
  parseTokens,
  TEXT_FOREGROUNDS,
  TEXT_SURFACES,
  WCAG_AA_NON_TEXT,
  WCAG_AA_NORMAL,
} from "../schema/tokens";

export type ContrastIssue = {
  file: string;
  line: number;
  message: string;
};

type TokenMap = Record<ColorTokenName, string>;
type Remap = { from: ColorTokenName; to: ColorTokenName; line: number };

const COLOR_VAR = /var\(--color-([a-z0-9-]+)\)/g;
const REMAP = /--color-([a-z0-9-]+)\s*:\s*var\(--color-([a-z0-9-]+)\)/g;

export async function checkStaticContrast(root: string): Promise<ContrastIssue[]> {
  const issues: ContrastIssue[] = [];
  let tokens: DesignTokens;
  try {
    tokens = parseTokens(
      JSON.parse(await readFile(join(root, "content/tokens/tokens.json"), "utf8")) as unknown,
    );
  } catch (error) {
    return [
      {
        file: "content/tokens/tokens.json",
        line: 1,
        message: error instanceof Error ? error.message : "tokens.json failed schema validation",
      },
    ];
  }

  issues.push(...checkCanonicalPairs(tokens));

  const cssFiles = await listCssFiles(root);
  for (const file of cssFiles) {
    const rel = relative(root, file);
    if (rel.endsWith("tokens.css")) continue;
    const source = await readFile(file, "utf8");
    issues.push(...checkCssContrast(rel, source, tokens));
  }
  return issues;
}

export function checkCanonicalPairs(tokens: DesignTokens): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  for (const mode of COLOR_MODES) {
    const colors = modeMap(tokens, mode);
    for (const foreground of TEXT_FOREGROUNDS) {
      for (const surface of TEXT_SURFACES) {
        pushRatio(
          issues,
          "content/tokens/tokens.json",
          1,
          mode,
          foreground,
          surface,
          colors[foreground],
          colors[surface],
          WCAG_AA_NORMAL,
        );
      }
    }
    pushRatio(
      issues,
      "content/tokens/tokens.json",
      1,
      mode,
      "on-accent",
      "accent",
      colors["on-accent"],
      colors.accent,
      WCAG_AA_NORMAL,
    );
    pushRatio(
      issues,
      "content/tokens/tokens.json",
      1,
      mode,
      "line-strong",
      "bg",
      colors["line-strong"],
      colors.bg,
      WCAG_AA_NON_TEXT,
    );
  }
  return issues;
}

export function checkCssContrast(
  file: string,
  source: string,
  tokens: DesignTokens,
): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  const remaps = collectRemaps(source);
  const pairs = collectPairs(source);
  for (const mode of COLOR_MODES) {
    const base = modeMap(tokens, mode);
    const remapped = applyRemaps(base, remaps);
    if (!remapped) {
      issues.push({
        file,
        line: remaps[0]?.line ?? 1,
        message: `${mode} token remap could not be resolved`,
      });
      continue;
    }
    for (const pair of pairs) {
      const fgName = resolveTokenName(pair.fg, remaps);
      const bgName = resolveTokenName(pair.bg, remaps);
      if (!fgName || !bgName) {
        issues.push({
          file,
          line: pair.line,
          message: `${mode} contrast pair ${pair.fg} / ${pair.bg} could not be resolved`,
        });
        continue;
      }
      const minimum = pair.nonText ? WCAG_AA_NON_TEXT : WCAG_AA_NORMAL;
      pushRatio(
        issues,
        file,
        pair.line,
        mode,
        pair.fg,
        pair.bg,
        remapped[fgName],
        remapped[bgName],
        minimum,
      );
    }
    if (remaps.length) {
      issues.push(...checkCanonicalPairsWithMap(file, remaps[0]?.line ?? 1, mode, remapped));
    }
  }
  return issues;
}

function checkCanonicalPairsWithMap(
  file: string,
  line: number,
  mode: ColorMode,
  colors: TokenMap,
): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  pushRatio(
    issues,
    file,
    line,
    mode,
    "on-accent",
    "accent",
    colors["on-accent"],
    colors.accent,
    WCAG_AA_NORMAL,
  );
  pushRatio(
    issues,
    file,
    line,
    mode,
    "accent",
    "accent-soft",
    colors.accent,
    colors["accent-soft"],
    WCAG_AA_NORMAL,
  );
  pushRatio(
    issues,
    file,
    line,
    mode,
    "ink",
    "accent-soft",
    colors.ink,
    colors["accent-soft"],
    WCAG_AA_NORMAL,
  );
  return issues;
}

function collectRemaps(source: string): Remap[] {
  const remaps: Remap[] = [];
  for (const match of source.matchAll(REMAP)) {
    const from = match[1];
    const to = match[2];
    if (!isColorToken(from) || !isColorToken(to)) continue;
    remaps.push({
      from,
      to,
      line: source.slice(0, match.index ?? 0).split("\n").length,
    });
  }
  return remaps;
}

function collectPairs(
  source: string,
): Array<{ fg: string; bg: string; line: number; nonText: boolean }> {
  const pairs: Array<{ fg: string; bg: string; line: number; nonText: boolean }> = [];
  const rulePattern = /\{([^{}]+)\}/g;
  for (const match of source.matchAll(rulePattern)) {
    const body = match[1] ?? "";
    const line = source.slice(0, match.index ?? 0).split("\n").length;
    const fg = firstColor(body, /(?:^|;)\s*color\s*:\s*([^;]+)/i);
    const bg = firstColor(body, /(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i);
    if (fg && bg) pairs.push({ fg, bg, line, nonText: false });
    const outline = firstColor(body, /(?:^|;)\s*outline(?:-color)?\s*:\s*([^;]+)/i);
    if (outline && bg && outline !== "line") pairs.push({ fg: outline, bg, line, nonText: true });
    const border = firstColor(body, /(?:^|;)\s*border(?:-color)?\s*:\s*([^;]+)/i);
    if (border === "line-strong" && bg) pairs.push({ fg: border, bg, line, nonText: true });
  }
  return pairs;
}

function firstColor(body: string, pattern: RegExp): string | null {
  const match = pattern.exec(body);
  if (!match?.[1]) return null;
  const token = [...match[1].matchAll(COLOR_VAR)][0]?.[1];
  return token ?? null;
}

function resolveTokenName(name: string, remaps: Remap[]): ColorTokenName | null {
  if (!isColorToken(name)) return null;
  let current: ColorTokenName = name;
  const seen = new Set<string>();
  while (true) {
    if (seen.has(current)) return null;
    seen.add(current);
    const remap = remaps.find((item) => item.from === current);
    if (!remap) return current;
    current = remap.to;
  }
}

function applyRemaps(base: TokenMap, remaps: Remap[]): TokenMap | null {
  const next = { ...base };
  for (const remap of remaps) {
    const resolved = resolveTokenName(remap.from, remaps);
    if (!resolved) return null;
    next[remap.from] = base[resolved];
  }
  return next;
}

function modeMap(tokens: DesignTokens, mode: ColorMode): TokenMap {
  const colors = tokens.color[mode];
  const map = {} as TokenMap;
  for (const name of COLOR_TOKEN_NAMES) {
    map[name] = colors[name].$value;
  }
  return map;
}

function pushRatio(
  issues: ContrastIssue[],
  file: string,
  line: number,
  mode: ColorMode,
  fgName: string,
  bgName: string,
  fg: string,
  bg: string,
  minimum: number,
): void {
  const ratio = contrastRatio(fg, bg);
  if (ratio === null) {
    issues.push({
      file,
      line,
      message: `${mode} ${fgName} / ${bgName} contrast could not be computed`,
    });
    return;
  }
  if (ratio < minimum) {
    issues.push({
      file,
      line,
      message: `${mode} ${fgName} contrast ${ratio.toFixed(2)} < ${minimum} against ${bgName}`,
    });
  }
}

function isColorToken(name: string | undefined): name is ColorTokenName {
  return Boolean(name && (COLOR_TOKEN_NAMES as readonly string[]).includes(name));
}

async function listCssFiles(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const scanRoot of ["site/src", "content"]) {
    await walkCss(join(root, scanRoot), files);
  }
  return files.sort();
}

async function walkCss(dir: string, files: string[]): Promise<void> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "dist" || entry.name === "node_modules") continue;
        await walkCss(path, files);
        continue;
      }
      if (entry.name.endsWith(".css")) files.push(path);
    }
  } catch {
    return;
  }
}
