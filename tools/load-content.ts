import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { curriculum } from "../content/curriculum";
import { terms } from "../content/glossary/terms";
import { rules } from "../content/guardrails/rules";
import { sources } from "../content/sources/sources";
import { platforms } from "../content/taxonomy";
import type { CompleteTheme } from "../schema/theme";
import { CONTENT } from "./paths";

const COMPLETE_SLUGS = [
  "01-visual-hierarchy",
  "09-mobile-touch-thumb-zone",
  "17-accessibility",
  "18-multi-platform",
  "37-constraint-layout-responsive",
] as const;

export async function loadCompleteThemes(): Promise<CompleteTheme[]> {
  const themes: CompleteTheme[] = [];
  for (const slug of COMPLETE_SLUGS) {
    const mod = (await import(`../content/themes/${slug}/theme.ts`)) as { theme: CompleteTheme };
    themes.push(mod.theme);
  }
  return themes;
}

export async function loadPlatformMarkdown(themeSlug: string, platform: string): Promise<string> {
  return readFile(join(CONTENT, "themes", themeSlug, "platforms", `${platform}.md`), "utf8");
}

export async function loadPlatformOverview(platform: string): Promise<string> {
  return readFile(join(CONTENT, "platforms", `${platform}.md`), "utf8");
}

export async function listThemeDirs(): Promise<string[]> {
  const dir = join(CONTENT, "themes");
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

export function loadStaticContent() {
  return { curriculum, terms, rules, sources, platforms };
}

export { COMPLETE_SLUGS };
