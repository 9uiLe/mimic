import { expect } from "bun:test";
import { curriculum } from "../content/curriculum";
import { flattenCategoryThemeIds } from "../schema/curriculum";
import {
  CATEGORY_COUNT,
  CATEGORY_IDS,
  isThemeId,
  THEME_COUNT,
  THEME_SLUG_PATTERN,
} from "../schema/ids";
import type { CatalogThemeMeta } from "../schema/theme";
import { listThemeDirs } from "../tools/discover";
import { CONTENT } from "../tools/paths";

/** Minimum implemented theme count; themes 01..52 must stay on disk until the curriculum shrinks. */
export const IMPLEMENTED_THEME_BASELINE = 52;

export function baselineThemeIds(): string[] {
  return Array.from({ length: IMPLEMENTED_THEME_BASELINE }, (_, index) =>
    String(index + 1).padStart(2, "0"),
  );
}

export function catalogThemeMetas(): CatalogThemeMeta[] {
  return curriculum.themes;
}

export function catalogThemeIdSet(): Set<string> {
  return new Set(curriculum.themes.map((theme) => theme.id));
}

export function expectedCatalogThemeIds(): string[] {
  return Array.from({ length: THEME_COUNT }, (_, index) => String(index + 1).padStart(2, "0"));
}

export function declaredCategoryThemeIds(): string[] {
  return flattenCategoryThemeIds(curriculum.categories);
}

export async function readImplementedThemeIdsFromDisk(contentRoot = CONTENT): Promise<string[]> {
  const slugs = await listThemeDirs(contentRoot);
  const catalogIds = catalogThemeIdSet();
  const ids: string[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const slug of slugs) {
    if (!THEME_SLUG_PATTERN.test(slug)) {
      throw new Error(`Theme directory ${slug} must match NN-kebab-slug`);
    }
    const id = slug.slice(0, 2);
    if (!isThemeId(id)) {
      throw new Error(`Theme directory ${slug} has an out-of-range id ${id}`);
    }
    if (!catalogIds.has(id)) {
      throw new Error(`Theme directory ${slug} is not listed in content/curriculum.ts`);
    }
    const catalogSlug = curriculum.themes.find((theme) => theme.id === id)?.slug;
    if (catalogSlug !== slug) {
      throw new Error(
        `Theme directory ${slug} must match catalog slug ${catalogSlug ?? "(missing)"}`,
      );
    }
    if (seenIds.has(id) || seenSlugs.has(slug)) {
      throw new Error(`Duplicate theme directory for id ${id} / slug ${slug}`);
    }
    seenIds.add(id);
    seenSlugs.add(slug);
    ids.push(id);
  }

  return ids.sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));
}

/** Planned theme ids in catalog order (same order as content/curriculum.ts themes). */
export function derivePlannedThemeIdsInCatalogOrder(implementedIds: Iterable<string>): string[] {
  const implemented = new Set(implementedIds);
  return curriculum.themes.filter((theme) => !implemented.has(theme.id)).map((theme) => theme.id);
}

export function resolveCurriculumStatusesFromImplemented(implementedIds: Iterable<string>) {
  const implemented = new Set(implementedIds);
  return curriculum.themes.map((theme) =>
    implemented.has(theme.id)
      ? { ...theme, status: "complete" as const }
      : { ...theme, status: "planned" as const },
  );
}

export function assertCatalogShape(): void {
  expect(curriculum.categories).toHaveLength(CATEGORY_COUNT);
  expect(curriculum.categories.map((category) => category.id)).toEqual([...CATEGORY_IDS]);
  expect(curriculum.themes).toHaveLength(THEME_COUNT);
  expect(new Set(curriculum.themes.map((theme) => theme.id)).size).toBe(THEME_COUNT);
  expect(new Set(expectedCatalogThemeIds())).toEqual(catalogThemeIdSet());
  expect(declaredCategoryThemeIds()).toEqual(curriculum.themes.map((theme) => theme.id));
  expect(new Set(declaredCategoryThemeIds()).size).toBe(THEME_COUNT);
}

export function assertImplementedBaseline(implementedIds: string[]): void {
  expect(implementedIds.length).toBeGreaterThanOrEqual(IMPLEMENTED_THEME_BASELINE);
  expect(implementedIds.length).toBeLessThanOrEqual(THEME_COUNT);
  for (const id of baselineThemeIds()) {
    expect(implementedIds).toContain(id);
  }
}

export function assertThemePartition(implementedIds: string[], plannedIds: string[]): void {
  const catalog = catalogThemeIdSet();
  const implemented = new Set(implementedIds);
  const planned = new Set(plannedIds);

  expect(implemented.size + planned.size).toBe(THEME_COUNT);
  expect(implemented.size + planned.size).toBe(catalog.size);

  for (const id of implemented) {
    expect(catalog.has(id)).toBe(true);
    expect(planned.has(id)).toBe(false);
  }
  for (const id of planned) {
    expect(catalog.has(id)).toBe(true);
    expect(implemented.has(id)).toBe(false);
  }

  expect(new Set([...implemented, ...planned])).toEqual(catalog);
}
