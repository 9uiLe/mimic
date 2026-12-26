import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { CompleteTheme } from "../schema/theme";
import {
  discoverContent,
  listThemeDirs,
  type ResolvedContent,
  resetDiscoverCache,
} from "./discover";
import { CONTENT } from "./paths";

let cached: Promise<ResolvedContent> | undefined;

export function resetResolvedContentCache(): void {
  cached = undefined;
  resetDiscoverCache();
}

export async function loadResolvedContent(
  load: () => Promise<ResolvedContent> = discoverContent,
): Promise<ResolvedContent> {
  cached ??= load().catch((err: unknown) => {
    cached = undefined;
    throw err;
  });
  return cached;
}

export async function loadCompleteThemes(): Promise<CompleteTheme[]> {
  return (await loadResolvedContent()).themes;
}

export async function loadPlatformMarkdown(themeSlug: string, platform: string): Promise<string> {
  return readFile(join(CONTENT, "themes", themeSlug, "platforms", `${platform}.md`), "utf8");
}

export async function loadPlatformOverview(platform: string): Promise<string> {
  return readFile(join(CONTENT, "platforms", `${platform}.md`), "utf8");
}

export async function loadStaticContent() {
  const content = await loadResolvedContent();
  return {
    curriculum: content.curriculum,
    terms: content.terms,
    rules: content.rules,
    sources: content.sources,
    platforms: content.platforms,
  };
}

export { listThemeDirs };
