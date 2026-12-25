import { describe, expect, test } from "bun:test";
import { catalog, completeThemes, glossary, rules } from "../content/index.ts";
import { completeThemeSchema } from "../schema/theme.ts";

describe("content catalog", () => {
  test("registers 38 themes across 9 phases", () => {
    expect(catalog).toHaveLength(38);
    expect(new Set(catalog.map((theme) => theme.phase)).size).toBe(9);
  });

  test("marks five pilot themes complete", () => {
    expect(catalog.filter((theme) => theme.status === "complete").map((theme) => theme.id)).toEqual(
      ["01", "09", "17", "18", "37"],
    );
  });
});

describe("complete themes", () => {
  test("satisfy the four-pillar schema", () => {
    for (const theme of completeThemes) {
      const parsed = completeThemeSchema.safeParse(theme);
      expect(parsed.success).toBe(true);
    }
  });

  test("theme 09 marks desktop and shared lanes not applicable", () => {
    const theme = completeThemes.find((item) => item.id === "09");
    expect(theme?.platforms["web-desktop"].applicability).toBe("not-applicable");
  });
});

describe("cross references", () => {
  test("glossary and rules are non-empty", () => {
    expect(glossary.length).toBeGreaterThan(10);
    expect(rules.length).toBeGreaterThan(5);
  });
});
