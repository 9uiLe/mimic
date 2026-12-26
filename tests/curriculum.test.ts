import { describe, expect, test } from "bun:test";
import { curriculum } from "../content/curriculum";
import { theme as visualHierarchy } from "../content/themes/01-visual-hierarchy/theme";
import { theme as button } from "../content/themes/41-button/theme";
import { curriculumCatalogSchema } from "../schema/curriculum";
import { PHASE_COUNT, THEME_COUNT } from "../schema/ids";
import { completeThemeSchema, themeIdSchema } from "../schema/theme";
import { themeMatchesHubFilter } from "../site/src/lib/hub-filter";
import { discoverContent, tryDiscoverContent } from "../tools/discover";
import {
  assertCatalogShape,
  assertImplementedBaseline,
  assertThemePartition,
  derivePlannedThemeIdsInCatalogOrder,
  readImplementedThemeIdsFromDisk,
  resolveCurriculumStatusesFromImplemented,
} from "./curriculum-helpers";

describe("curriculum catalog", () => {
  test("content/curriculum.ts is the 12-phase, 62-theme SSOT", () => {
    expect(curriculumCatalogSchema.safeParse(curriculum).success).toBe(true);
    expect(curriculum.phases).toHaveLength(PHASE_COUNT);
    expect(curriculum.themes).toHaveLength(THEME_COUNT);
    expect(curriculum.phases.at(-1)?.id).toBe(12);
    expect(curriculum.phases.at(-1)?.title).toBe("Phase 12：視覚クラフト・構造・運用ガバナンス");
    expect(curriculum.hub.summary).toContain("全12フェーズ・62テーマ");
    expect(curriculum.themes.map((theme) => theme.id).slice(-10)).toEqual([
      "59",
      "60",
      "61",
      "62",
      "53",
      "54",
      "55",
      "56",
      "57",
      "58",
    ]);
    expect(
      curriculum.themes.filter((theme) => theme.phase === 11).map((theme) => theme.id),
    ).toEqual(["41", "42", "43", "44", "45", "46", "47", "48", "49", "50", "59", "60", "61", "62"]);
    expect(
      curriculum.themes.filter((theme) => theme.phase === 12).map((theme) => theme.id),
    ).toEqual(["53", "54", "55", "56", "57", "58"]);
  });

  test("schema rejects a complete catalog missing theme 57", async () => {
    const catalog = {
      ...curriculum,
      themes: curriculum.themes.filter((theme) => theme.id !== "57"),
    };
    expect(catalog.themes).toHaveLength(THEME_COUNT - 1);
    expect(curriculumCatalogSchema.safeParse(catalog).success).toBe(false);
    const result = await tryDiscoverContent({ catalog });
    expect(result.issues.some((issue) => issue.code === "schema.catalog")).toBe(true);
    expect(result.content.curriculum.themes).toEqual([]);
  });

  test("schema rejects a complete catalog missing Phase 12", async () => {
    const catalog = {
      ...curriculum,
      phases: curriculum.phases.filter((phase) => phase.id !== 12),
    };
    expect(catalog.phases).toHaveLength(PHASE_COUNT - 1);
    expect(curriculumCatalogSchema.safeParse(catalog).success).toBe(false);
    const result = await tryDiscoverContent({ catalog });
    expect(result.issues.some((issue) => issue.code === "schema.catalog")).toBe(true);
    expect(result.content.curriculum.phases).toEqual([]);
  });

  test("schema accepts phase 12 and theme 62, and rejects out-of-range ids", () => {
    expect(completeThemeSchema.safeParse({ ...visualHierarchy, phase: 12 }).success).toBe(true);
    expect(completeThemeSchema.safeParse({ ...visualHierarchy, phase: 13 }).success).toBe(false);
    expect(
      completeThemeSchema.safeParse({
        ...visualHierarchy,
        id: "62",
        slug: "62-avatar-media-carousel",
        phase: 12,
      }).success,
    ).toBe(true);
    expect(
      completeThemeSchema.safeParse({
        ...visualHierarchy,
        id: "63",
        slug: "63-out-of-range",
      }).success,
    ).toBe(false);
  });

  test("theme id errors name the current THEME_COUNT bound", () => {
    const result = themeIdSchema.safeParse("63");
    expect(result.success).toBe(false);
    if (result.success) throw new Error("theme 63 must fail");
    expect(result.error.issues[0]?.message).toBe(
      `Theme id must be a two-digit id between 01 and ${String(THEME_COUNT).padStart(2, "0")}.`,
    );
  });

  test("Phase 11 still requires designEngineering and Phase 12 does not", () => {
    const { designEngineering: _removed, ...buttonWithoutEngineering } = button;
    expect(completeThemeSchema.safeParse(button).success).toBe(true);
    expect(completeThemeSchema.safeParse(buttonWithoutEngineering).success).toBe(false);
    expect(
      completeThemeSchema.safeParse({
        ...buttonWithoutEngineering,
        id: "53",
        slug: "53-optical-alignment-detail",
        phase: 12,
      }).success,
    ).toBe(true);
    expect(
      completeThemeSchema.safeParse({
        ...button,
        id: "59",
        slug: "59-tabs-accordion-stepper",
        phase: 11,
      }).success,
    ).toBe(true);
  });

  test("malformed catalog fields report issues without throwing", async () => {
    const result = await tryDiscoverContent({
      catalog: { hub: null, phases: null, themes: null },
    });
    expect(result.issues.some((issue) => issue.code === "schema.catalog")).toBe(true);
    expect(result.content.curriculum.hub.title).toBe("");
    expect(result.content.curriculum.phases).toEqual([]);
    expect(result.content.curriculum.themes).toEqual([]);
  });

  test("hub filter keeps Phase 12 with Phase 10-12", () => {
    expect(themeMatchesHubFilter(12, "p10-12")).toBe(true);
    expect(themeMatchesHubFilter(11, "p10-12")).toBe(true);
    expect(themeMatchesHubFilter(9, "p10-12")).toBe(false);
    expect(themeMatchesHubFilter(12, "all")).toBe(true);
  });
});

describe("resolved curriculum", () => {
  test("on-disk themes partition the 62-theme catalog against discovery", async () => {
    assertCatalogShape();
    const implementedIds = await readImplementedThemeIdsFromDisk();
    assertImplementedBaseline(implementedIds);
    const plannedIds = derivePlannedThemeIdsInCatalogOrder(implementedIds);
    assertThemePartition(implementedIds, plannedIds);

    const content = await discoverContent();
    expect(content.curriculum.phases).toHaveLength(PHASE_COUNT);
    expect(content.curriculum.themes).toHaveLength(THEME_COUNT);
    expect(content.curriculum.phases.find((phase) => phase.id === 12)?.title).toBe(
      "Phase 12：視覚クラフト・構造・運用ガバナンス",
    );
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
    expect(content.curriculum.themes.find((theme) => theme.id === "52")?.phase).toBe(9);
  });

  test("Phase 12 stays planned on the hub filter when excluded from an implemented fixture", () => {
    const phaseTwelveCatalog = curriculum.themes.filter((theme) => theme.phase === 12);
    expect(phaseTwelveCatalog).toHaveLength(6);
    expect(phaseTwelveCatalog.map((theme) => theme.id)).toEqual([
      "53",
      "54",
      "55",
      "56",
      "57",
      "58",
    ]);

    const fixtureImplemented = new Set(
      curriculum.themes.filter((theme) => theme.phase !== 12).map((theme) => theme.id),
    );
    const resolved = resolveCurriculumStatusesFromImplemented(fixtureImplemented);
    const phaseTwelve = resolved.filter((theme) => theme.phase === 12);
    expect(phaseTwelve.every((theme) => theme.status === "planned")).toBe(true);
    expect(curriculum.phases.some((phase) => phase.id === 12)).toBe(true);
    const visible = phaseTwelve.filter((theme) => themeMatchesHubFilter(theme.phase, "p10-12"));
    expect(visible.map((theme) => theme.id)).toEqual(phaseTwelveCatalog.map((theme) => theme.id));
    expect(visible.filter((theme) => themeMatchesHubFilter(theme.phase, "p7-9"))).toEqual([]);
  });
});
