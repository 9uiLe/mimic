import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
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
import { ROOT } from "../tools/paths";

const NEUTRAL_TOKEN_NAMES = ["bg", "bg-elevated", "bg-subtle", "line", "line-strong"] as const;
const NEUTRAL_CHROMA_MAX = 0.004;
const WARM_HUE_MIN = 75;
const WARM_HUE_MAX = 85;
const WCAG_AAA_NORMAL = 7;

describe("token schema", () => {
  test("accepts the repository token table", () => {
    const parsed = parseTokens(tokens);
    expect(parsed.type.h1.size.$value).toBe("20px");
    expect(parsed.type.h2.size.$value).toBe("16px");
    expect(parsed.type["body-1"].size.$value).toBe("13px");
    expect(parsed.type["body-2"].size.$value).toBe("13px");
    expect(parsed.space["32"].$value).toBe("32px");
    expect(parsed.color.light.bg.$value).toBe("oklch(0.98 0.002 252)");
    expect(parsed.color.dark.bg.$value).toBe("oklch(0.17 0.003 252)");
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
      expect(
        contrastRatio(colors["line-strong"].$value, colors["bg-subtle"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NON_TEXT);
      expect(contrastRatio(colors.ink.$value, colors.bg.$value) ?? 0).toBeGreaterThanOrEqual(
        WCAG_AAA_NORMAL,
      );
      expect(
        contrastRatio(colors.ink.$value, colors["bg-elevated"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AAA_NORMAL);
      expect(
        contrastRatio(colors.ink.$value, colors["bg-subtle"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AAA_NORMAL);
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
    commented.color.light.bg.$value = "oklch(0.98 0.002 252) /* leak */";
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
    expect(css).toContain("--color-bg: oklch(0.98 0.002 252);");
    expect(css).toContain("--color-ink-secondary: oklch(0.4 0.02 252);");
    expect(css).toContain("--color-bg: oklch(0.17 0.003 252);");
    expect(css).toContain("--color-accent: oklch(0.75 0.1 252);");
    expect(css).toContain("--space-4: 4px;");
    expect(css).toContain("--space-32: 32px;");
    expect(css).toContain("--space-40: 40px;");
    expect(css).toContain("--space-48: 48px;");
    expect(css).toContain("--space-64: 64px;");
    expect(css).toContain("--type-h1-size: 20px;");
    expect(css).toContain("--type-h2-size: 16px;");
    expect(css).toContain("--type-body-1-size: 13px;");
    expect(css).not.toContain("[data-demo-id]");
    expect(css).not.toContain("--type-demo-");
    expect(css).not.toContain("--type-h1-size: 22px;");
    expect(css).not.toContain("--type-h1-size: 21px;");
    expect(css).toContain("--type-h1-size: 18px;");
    expect(css).toContain("--type-compact-size: 14px;");
    expect(css).toContain("--duration-fast: 220ms;");
    expect(css).toContain("--duration-slow: 850ms;");
    expect(css).not.toContain("--color-light-bg:");
    expect(css).not.toContain("--color-dark-bg:");
  });

  test("renderTokensCss keeps light defaults and dark overrides", () => {
    const css = renderTokensCss(parseTokens(tokens));
    const rootBlock = css.slice(css.indexOf(":root {"), css.indexOf("@media"));
    expect(rootBlock).toContain("oklch(0.98 0.002 252)");
    expect(rootBlock).not.toContain("oklch(0.17 0.003 252)");
    expect(css).toContain(':root[data-color-mode="dark"] {\n  --color-bg: oklch(0.17 0.003 252);');
    expect(css).toContain("--color-warning: oklch(0.8 0.145 68);");
  });
});

describe("neutral hue and surface elevation", () => {
  test("keeps neutral tokens cool and low-chroma in light and dark modes", () => {
    const parsed = parseTokens(tokens);
    for (const mode of COLOR_MODES) {
      for (const name of NEUTRAL_TOKEN_NAMES) {
        const value = parsed.color[mode][name].$value;
        const parsedColor = parseOklch(value);
        expect(parsedColor).not.toBeNull();
        expect(oklchChroma(value) ?? 1).toBeLessThanOrEqual(NEUTRAL_CHROMA_MAX);
        const hue = parsedColor?.h ?? 0;
        const chroma = parsedColor?.c ?? 1;
        if (chroma > 0) {
          expect(hue < WARM_HUE_MIN || hue > WARM_HUE_MAX).toBe(true);
          expect(hue).toBe(252);
        }
      }
    }
  });

  test("orders light and dark surface lightness for elevation", () => {
    const parsed = parseTokens(tokens);
    const lightSubtle = oklchLightness(parsed.color.light["bg-subtle"].$value) ?? 0;
    const lightBg = oklchLightness(parsed.color.light.bg.$value) ?? 0;
    const lightElevated = oklchLightness(parsed.color.light["bg-elevated"].$value) ?? 0;
    expect(lightSubtle).toBeLessThan(lightBg);
    expect(lightBg).toBeLessThan(lightElevated);

    const darkBg = oklchLightness(parsed.color.dark.bg.$value) ?? 0;
    const darkSubtle = oklchLightness(parsed.color.dark["bg-subtle"].$value) ?? 0;
    const darkElevated = oklchLightness(parsed.color.dark["bg-elevated"].$value) ?? 0;
    expect(darkBg).toBeLessThan(darkSubtle);
    expect(darkSubtle).toBeLessThan(darkElevated);
  });
});

describe("site surface and accent CSS", () => {
  test("lifts clickable cards and demos above recessed planned surfaces", async () => {
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).toMatch(
      /\.theme-card \{[^}]*color: var\(--color-ink\);[^}]*background: var\(--color-bg-elevated\);[^}]*border: 1px solid var\(--color-line\);/s,
    );
    expect(css).toMatch(
      /\.theme-card\[data-status="planned"\] \{[^}]*background: var\(--color-bg-subtle\);/s,
    );
    expect(css).toMatch(
      /html \[data-demo-id\] \[data-preview-frame\][\s\S]*border: 1px solid var\(--color-line\);/,
    );
    expect(css).not.toMatch(/article\.demo \{/);
    expect(css).toMatch(/dt\[data-salience="primary"\] \{[^}]*color: var\(--color-ink\);/s);
    expect(css).toMatch(/\.metric strong \{[^}]*color: var\(--color-ink\);/s);
    expect(css).not.toMatch(/\.theme-card \{[^}]*color: inherit;/s);
  });
});
