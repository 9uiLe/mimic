import { describe, expect, test } from "bun:test";
import { curriculum } from "../content/curriculum";
import { theme as visualHierarchy } from "../content/themes/01-visual-hierarchy/theme";
import { theme as button } from "../content/themes/41-button/theme";
import { theme as toastBannerMicroCraft } from "../content/themes/71-toast-banner-alert-micro-craft/theme";
import { curriculumCatalogSchema, flattenCategoryThemeIds } from "../schema/curriculum";
import {
  CATEGORY_COUNT,
  CATEGORY_IDS,
  DESIGN_ENGINEERING_THEME_IDS,
  THEME_COUNT,
} from "../schema/ids";
import { completeThemeSchema, themeIdSchema } from "../schema/theme";
import { discoverContent, tryDiscoverContent } from "../tools/discover";
import {
  assertCatalogShape,
  assertImplementedBaseline,
  assertThemePartition,
  declaredCategoryThemeIds,
  derivePlannedThemeIdsInCatalogOrder,
  expectedCatalogThemeIds,
  readImplementedThemeIdsFromDisk,
  resolveCurriculumStatusesFromImplemented,
} from "./curriculum-helpers";

describe("curriculum catalog", () => {
  test("content/curriculum.ts is the category SSOT for every registered theme", () => {
    expect(curriculumCatalogSchema.safeParse(curriculum).success).toBe(true);
    expect(curriculum.categories).toHaveLength(CATEGORY_COUNT);
    expect(curriculum.themes).toHaveLength(THEME_COUNT);
    expect(curriculum.categories.map((category) => category.id)).toEqual([...CATEGORY_IDS]);
    expect(curriculum.hub.summary).not.toMatch(/\d+\s*(?:テーマ|カテゴリ)/);
    expect(curriculum.hub.summary).not.toContain("全");
    expect(declaredCategoryThemeIds()).toEqual(curriculum.themes.map((theme) => theme.id));
    expect(new Set(declaredCategoryThemeIds())).toEqual(new Set(expectedCatalogThemeIds()));
    for (const category of curriculum.categories) {
      expect(new Set(category.themeIds).size).toBe(category.themeIds.length);
      expect(
        curriculum.themes
          .filter((theme) => theme.category === category.id)
          .map((theme) => theme.id),
      ).toEqual([...category.themeIds]);
    }
  });

  test("schema rejects a complete catalog missing a registered theme", async () => {
    const missingId = curriculum.themes.at(-1)?.id;
    const catalog = {
      ...curriculum,
      themes: curriculum.themes.filter((theme) => theme.id !== missingId),
    };
    expect(catalog.themes).toHaveLength(THEME_COUNT - 1);
    expect(curriculumCatalogSchema.safeParse(catalog).success).toBe(false);
    const result = await tryDiscoverContent({ catalog });
    expect(result.issues.some((issue) => issue.code === "schema.catalog")).toBe(true);
    expect(result.content.curriculum.themes).toEqual([]);
  });

  test("schema rejects a complete catalog missing a category", async () => {
    const catalog = {
      ...curriculum,
      categories: curriculum.categories.slice(0, -1),
    };
    expect(catalog.categories).toHaveLength(CATEGORY_COUNT - 1);
    expect(curriculumCatalogSchema.safeParse(catalog).success).toBe(false);
    const result = await tryDiscoverContent({ catalog });
    expect(result.issues.some((issue) => issue.code === "schema.catalog")).toBe(true);
    expect(result.content.curriculum.categories).toEqual([]);
  });

  test("schema accepts declared categories and rejects unknown ids", () => {
    expect(
      completeThemeSchema.safeParse({ ...visualHierarchy, category: "research-strategy-ai" })
        .success,
    ).toBe(true);
    expect(
      completeThemeSchema.safeParse({ ...visualHierarchy, category: "not-a-category" }).success,
    ).toBe(false);
    expect(completeThemeSchema.safeParse(toastBannerMicroCraft).success).toBe(true);
    expect(toastBannerMicroCraft.id).toBe(String(THEME_COUNT).padStart(2, "0"));
    expect(
      completeThemeSchema.safeParse({
        ...visualHierarchy,
        id: String(THEME_COUNT + 1).padStart(2, "0"),
        slug: `${String(THEME_COUNT + 1).padStart(2, "0")}-out-of-range`,
      }).success,
    ).toBe(false);
  });

  test("theme id errors name the current THEME_COUNT bound", () => {
    const overflow = String(THEME_COUNT + 1).padStart(2, "0");
    const result = themeIdSchema.safeParse(overflow);
    expect(result.success).toBe(false);
    if (result.success) throw new Error(`theme ${overflow} must fail`);
    expect(result.error.issues[0]?.message).toBe(
      `Theme id must be a two-digit id between 01 and ${String(THEME_COUNT).padStart(2, "0")}.`,
    );
  });

  test("component-anatomy themes still require designEngineering", () => {
    const { designEngineering: _removed, ...buttonWithoutEngineering } = button;
    expect(completeThemeSchema.safeParse(button).success).toBe(true);
    expect(completeThemeSchema.safeParse(buttonWithoutEngineering).success).toBe(false);
    expect((DESIGN_ENGINEERING_THEME_IDS as readonly string[]).includes(button.id)).toBe(true);
    expect(
      completeThemeSchema.safeParse({
        ...buttonWithoutEngineering,
        id: "53",
        slug: "53-optical-alignment-detail",
        category: "visual-brand",
      }).success,
    ).toBe(true);
  });

  test("malformed catalog fields report issues without throwing", async () => {
    const result = await tryDiscoverContent({
      catalog: { hub: null, categories: null, themes: null },
    });
    expect(result.issues.some((issue) => issue.code === "schema.catalog")).toBe(true);
    expect(result.content.curriculum.hub.title).toBe("");
    expect(result.content.curriculum.categories).toEqual([]);
    expect(result.content.curriculum.themes).toEqual([]);
  });

  test("declared category order stays independent of theme-number sorting", () => {
    const declared = flattenCategoryThemeIds(curriculum.categories);
    const numeric = [...declared].sort((left, right) =>
      left.localeCompare(right, undefined, { numeric: true }),
    );
    expect(declared).not.toEqual(numeric);
    expect(declared).toEqual(curriculum.themes.map((theme) => theme.id));
  });
});

describe("resolved curriculum", () => {
  test("on-disk themes partition the catalog against discovery", async () => {
    assertCatalogShape();
    const implementedIds = await readImplementedThemeIdsFromDisk();
    assertImplementedBaseline(implementedIds);
    const plannedIds = derivePlannedThemeIdsInCatalogOrder(implementedIds);
    assertThemePartition(implementedIds, plannedIds);

    const content = await discoverContent();
    expect(content.curriculum.categories).toHaveLength(CATEGORY_COUNT);
    expect(content.curriculum.themes).toHaveLength(THEME_COUNT);
    expect(content.themes.map((theme) => theme.id).sort()).toEqual([...implementedIds].sort());
    expect(content.themes).toHaveLength(implementedIds.length);
    expect(
      content.curriculum.themes
        .filter((theme) => theme.status === "complete")
        .map((theme) => theme.id)
        .sort(),
    ).toEqual([...implementedIds].sort());
    expect(
      content.curriculum.themes
        .filter((theme) => theme.status === "planned")
        .map((theme) => theme.id),
    ).toEqual(plannedIds);
    for (const theme of content.themes) {
      const catalogTheme = content.curriculum.themes.find((item) => item.id === theme.id);
      expect(catalogTheme?.category).toBe(theme.category);
    }
  });

  test("a category stays planned in the catalog when excluded from an implemented fixture", () => {
    const lastCategory = curriculum.categories.at(-1);
    if (!lastCategory) throw new Error("last category is required");
    const lastIds = [...lastCategory.themeIds];
    expect(lastIds.length).toBeGreaterThan(0);

    const fixtureImplemented = new Set(
      curriculum.themes
        .filter((theme) => theme.category !== lastCategory.id)
        .map((theme) => theme.id),
    );
    const resolved = resolveCurriculumStatusesFromImplemented(fixtureImplemented);
    const lastThemes = resolved.filter((theme) => theme.category === lastCategory.id);
    expect(lastThemes.every((theme) => theme.status === "planned")).toBe(true);
    expect(lastThemes.map((theme) => theme.id)).toEqual(lastIds);
  });
});
