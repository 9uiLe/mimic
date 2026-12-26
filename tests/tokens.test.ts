import { describe, expect, test } from "bun:test";
import tokens from "../content/tokens/tokens.json";
import {
  CHROMA_MAX,
  COLOR_MODES,
  COLOR_TOKEN_NAMES,
  contrastRatio,
  INK_DELTA_L_MIN,
  oklchChroma,
  oklchLightness,
  oklchToLinearSrgb,
  parseOklch,
  parseTokens,
  TEXT_FOREGROUNDS,
  TEXT_SURFACES,
  WCAG_AA_NON_TEXT,
  WCAG_AA_NORMAL,
} from "../schema/tokens";
import { generateTokens, renderTokensCss } from "../tools/generate-tokens";

describe("token schema", () => {
  test("accepts the repository token table", () => {
    const parsed = parseTokens(tokens);
    expect(parsed.type.h1.size.$value).toBe("24px");
    expect(parsed.space["48"].$value).toBe("48px");
    expect(parsed.color.light.bg.$value).toBe("oklch(0.975 0.005 85)");
    expect(parsed.color.dark.bg.$value).toBe("oklch(0.19 0.005 75)");
    expect(parsed.duration.fast.$value).toBe("220ms");
    expect(parsed.duration.slow.$value).toBe("850ms");
  });

  test("defines 15 OKLCH tokens in both light and dark maps", () => {
    const parsed = parseTokens(tokens);
    for (const mode of COLOR_MODES) {
      expect(Object.keys(parsed.color[mode]).sort()).toEqual([...COLOR_TOKEN_NAMES].sort());
      for (const name of COLOR_TOKEN_NAMES) {
        expect(parsed.color[mode][name].$value.startsWith("oklch(")).toBe(true);
      }
    }
  });

  test("enforces ΔL >= 0.08 between ink-secondary and ink-tertiary in both modes", () => {
    const parsed = parseTokens(tokens);
    for (const mode of COLOR_MODES) {
      const secondary = oklchLightness(parsed.color[mode]["ink-secondary"].$value);
      const tertiary = oklchLightness(parsed.color[mode]["ink-tertiary"].$value);
      expect(secondary).not.toBeNull();
      expect(tertiary).not.toBeNull();
      expect(Math.abs((tertiary ?? 0) - (secondary ?? 0))).toBeGreaterThanOrEqual(INK_DELTA_L_MIN);
    }

    const lightClone = structuredClone(tokens);
    lightClone.color.light["ink-tertiary"].$value = "oklch(0.42 0.018 252)";
    expect(() => parseTokens(lightClone)).toThrow();

    const darkClone = structuredClone(tokens);
    darkClone.color.dark["ink-tertiary"].$value = "oklch(0.76 0.018 252)";
    expect(() => parseTokens(darkClone)).toThrow();
  });

  test("enforces WCAG AA contrast in light and dark modes", () => {
    const parsed = parseTokens(tokens);
    for (const mode of COLOR_MODES) {
      const colors = parsed.color[mode];
      for (const foreground of TEXT_FOREGROUNDS) {
        for (const surface of TEXT_SURFACES) {
          const ratio = contrastRatio(colors[foreground].$value, colors[surface].$value);
          expect(ratio).not.toBeNull();
          expect(ratio ?? 0).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
        }
      }
      expect(
        contrastRatio(colors["on-accent"].$value, colors.accent.$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
      expect(
        contrastRatio(colors.danger.$value, colors["danger-soft"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
      expect(
        contrastRatio(colors.accent.$value, colors["accent-soft"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
      expect(
        contrastRatio(colors.ink.$value, colors["accent-soft"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
      expect(
        contrastRatio(colors.ink.$value, colors["danger-soft"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
      expect(
        contrastRatio(colors["line-strong"].$value, colors.bg.$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NON_TEXT);
      expect(
        contrastRatio(colors["line-strong"].$value, colors["bg-elevated"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NON_TEXT);
    }

    const lightFail = structuredClone(tokens);
    lightFail.color.light["ink-tertiary"].$value = "oklch(0.72 0.018 252)";
    expect(() => parseTokens(lightFail)).toThrow();

    const darkFail = structuredClone(tokens);
    darkFail.color.dark["ink-tertiary"].$value = "oklch(0.40 0.018 252)";
    expect(() => parseTokens(darkFail)).toThrow();
  });

  test("rejects chroma overflow above the approved vivid band", () => {
    const parsed = parseTokens(tokens);
    for (const mode of COLOR_MODES) {
      for (const name of COLOR_TOKEN_NAMES) {
        expect(oklchChroma(parsed.color[mode][name].$value) ?? 1).toBeLessThanOrEqual(CHROMA_MAX);
      }
    }
    const clone = structuredClone(tokens);
    clone.color.light.danger.$value = "oklch(0.48 0.22 24)";
    expect(() => parseTokens(clone)).toThrow();
  });

  test("rejects out-of-range OKLCH values", () => {
    expect(parseOklch("oklch(2.5 0.05 250)")).toBeNull();
    const clone = structuredClone(tokens);
    clone.color.light.bg.$value = "oklch(2.5 0.05 250)";
    expect(() => parseTokens(clone)).toThrow();
  });

  test("maps out-of-gamut OKLCH into sRGB by reducing chroma", () => {
    for (const value of [
      tokens.color.light.success.$value,
      tokens.color.light.warning.$value,
      tokens.color.light["danger-soft"].$value,
      tokens.color.dark.danger.$value,
    ]) {
      const rgb = oklchToLinearSrgb(value);
      expect(rgb).not.toBeNull();
      for (const channel of rgb ?? []) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(1);
      }
    }
  });

  test("rejects unsafe token values and keys", () => {
    const commented = structuredClone(tokens);
    commented.color.light.bg.$value = "oklch(0.975 0.005 85) /* leak */";
    expect(() => parseTokens(commented)).toThrow();

    const newline = structuredClone(tokens);
    newline.color.dark.ink.$value = "oklch(0.95 0.010 252)\n";
    expect(() => parseTokens(newline)).toThrow();

    const badKey = structuredClone(tokens) as typeof tokens & {
      color: typeof tokens.color & { Bad_Key?: { $type: string; $value: string } };
    };
    badKey.color.Bad_Key = { $type: "color", $value: "oklch(0.5 0.02 252)" };
    expect(() => parseTokens(badKey)).toThrow();
  });
});

describe("generated token CSS", () => {
  test("emits :root, prefers-color-scheme dark, and explicit theme selectors", async () => {
    const css = await generateTokens();
    expect(css).toContain(":root {");
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain(':root:not([data-color-mode="light"])');
    expect(css).toContain(':root[data-color-mode="light"]');
    expect(css).toContain(':root[data-color-mode="dark"]');
    expect(css).toContain("color-scheme: light;");
    expect(css).toContain("color-scheme: dark;");
    expect(css).toContain("--color-bg: oklch(0.975 0.005 85);");
    expect(css).toContain("--color-ink-secondary: oklch(0.4 0.02 252);");
    expect(css).toContain("--color-bg: oklch(0.19 0.005 75);");
    expect(css).toContain("--color-accent: oklch(0.75 0.1 252);");
    expect(css).toContain("--space-4: 4px;");
    expect(css).toContain("--space-48: 48px;");
    expect(css).toContain("--type-h1-size: 24px;");
    expect(css).toContain("--duration-fast: 220ms;");
    expect(css).toContain("--duration-slow: 850ms;");
    expect(css).not.toContain("--color-light-bg:");
    expect(css).not.toContain("--color-dark-bg:");
  });

  test("renderTokensCss keeps light defaults and dark overrides", () => {
    const css = renderTokensCss(parseTokens(tokens));
    const rootBlock = css.slice(css.indexOf(":root {"), css.indexOf("@media"));
    expect(rootBlock).toContain("oklch(0.975 0.005 85)");
    expect(rootBlock).not.toContain("oklch(0.19 0.005 75)");
    expect(css).toContain(':root[data-color-mode="dark"] {\n  --color-bg: oklch(0.19 0.005 75);');
    expect(css).toContain("--color-warning: oklch(0.8 0.145 68);");
  });
});
