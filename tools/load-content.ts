import type { CompleteTheme } from "../schema/theme";
import {
  discoverContent,
  listThemeDirs,
  type ResolvedContent,
  resetDiscoverCache,
} from "./discover";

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
