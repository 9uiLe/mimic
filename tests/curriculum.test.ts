import { describe, expect, test } from "bun:test";
import { curriculum } from "../content/curriculum";
import { theme as visualHierarchy } from "../content/themes/01-visual-hierarchy/theme";
import { theme as button } from "../content/themes/41-button/theme";
import {
  expandCurriculumCatalog,
  expandedCurriculumCatalogSchema,
  PHASE_12,
  UPCOMING_CATALOG_THEMES,
} from "../schema/curriculum";
import { PHASE_COUNT, THEME_COUNT } from "../schema/ids";
import { completeThemeSchema } from "../schema/theme";
import { themeMatchesHubFilter } from "../site/src/lib/hub-filter";
import { discoverContent } from "../tools/discover";

describe("curriculum expansion", () => {
  test("accepts the current 52-theme catalog and fills Phase 12 plus themes 53-62", () => {
    expect(curriculum.phases).toHaveLength(11);
    expect(curriculum.themes).toHaveLength(52);

    const expanded = expandCurriculumCatalog(curriculum);
    expect(expandedCurriculumCatalogSchema.safeParse(expanded).success).toBe(true);
    expect(expanded.phases).toHaveLength(PHASE_COUNT);
    expect(expanded.themes).toHaveLength(THEME_COUNT);
    expect(expanded.phases.at(-1)).toEqual(PHASE_12);
    expect(expanded.hub.summary).toContain("全12フェーズ・62テーマ");
    expect(expanded.themes.map((theme) => theme.id).slice(-10)).toEqual([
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
    expect(expanded.themes.filter((theme) => theme.phase === 11).map((theme) => theme.id)).toEqual([
      "41",
      "42",
      "43",
      "44",
      "45",
      "46",
      "47",
      "48",
      "49",
      "50",
      "59",
      "60",
      "61",
      "62",
    ]);
    expect(expanded.themes.filter((theme) => theme.phase === 12).map((theme) => theme.id)).toEqual([
      "53",
      "54",
      "55",
      "56",
      "57",
      "58",
    ]);
  });

  test("is idempotent when the catalog already contains Phase 12 and themes 53-62", () => {
    const expanded = expandCurriculumCatalog(curriculum);
    expect(expandCurriculumCatalog(expanded)).toEqual(expanded);
    expect(expandCurriculumCatalog({ ...curriculum, ...expanded })).toEqual(expanded);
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

  test("hub filter keeps Phase 12 with Phase 10-12 and tolerates an empty phase", () => {
    expect(themeMatchesHubFilter(12, "p10-12")).toBe(true);
    expect(themeMatchesHubFilter(11, "p10-12")).toBe(true);
    expect(themeMatchesHubFilter(9, "p10-12")).toBe(false);
    expect(themeMatchesHubFilter(12, "all")).toBe(true);
    const phaseTwelveThemes = UPCOMING_CATALOG_THEMES.filter((theme) => theme.phase === 12);
    expect(phaseTwelveThemes).toHaveLength(6);
    expect(
      [].filter((theme: { phase: number }) => themeMatchesHubFilter(theme.phase, "p10-12")),
    ).toEqual([]);
  });
});

describe("resolved curriculum", () => {
  test("current content resolves to 12 phases and 62 catalog themes", async () => {
    const content = await discoverContent();
    expect(content.curriculum.phases).toHaveLength(PHASE_COUNT);
    expect(content.curriculum.themes).toHaveLength(THEME_COUNT);
    expect(content.curriculum.phases.find((phase) => phase.id === 12)?.title).toBe(PHASE_12.title);
    expect(content.themes).toHaveLength(52);
    expect(
      content.curriculum.themes
        .filter((theme) => theme.status === "planned")
        .map((theme) => theme.id),
    ).toEqual(["59", "60", "61", "62", "53", "54", "55", "56", "57", "58"]);
    expect(content.curriculum.themes.find((theme) => theme.id === "52")?.phase).toBe(9);
  });
});
