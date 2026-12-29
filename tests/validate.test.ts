import { describe, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CATEGORY_COUNT, THEME_COUNT } from "../schema/ids";
import { discoverContent } from "../tools/discover";
import { generateAgentOutputs } from "../tools/generate-agent";
import { generateTokens } from "../tools/generate-tokens";
import { validateAll } from "../tools/validate";

describe("content validation", () => {
  test("curriculum status is derived from discovered themes", async () => {
    const content = await discoverContent();
    const complete = content.curriculum.themes.filter((theme) => theme.status === "complete");
    const planned = content.curriculum.themes.filter((theme) => theme.status === "planned");

    expect(content.curriculum.themes).toHaveLength(THEME_COUNT);
    expect(content.curriculum.categories).toHaveLength(CATEGORY_COUNT);
    expect(complete.length + planned.length).toBe(THEME_COUNT);
    expect(complete).toHaveLength(content.themes.length);
    expect(complete.map((theme) => theme.slug).sort()).toEqual(
      content.themes.map((theme) => theme.slug).sort(),
    );
    expect(content.curriculum.themes.find((theme) => theme.id === "51")?.category).toBe(
      "visual-brand",
    );
    expect(content.curriculum.themes.find((theme) => theme.id === "52")?.category).toBe(
      "visual-brand",
    );
    expect(
      content.curriculum.categories.find((category) => category.id === "visual-brand")?.themeIds,
    ).toEqual(["01", "02", "03", "04", "05", "27", "37", "38", "51", "52", "53", "54"]);
    expect(content.curriculum.themes.find((theme) => theme.id === "53")?.category).toBe(
      "visual-brand",
    );
    expect(content.curriculum.themes.find((theme) => theme.id === "59")?.category).toBe(
      "components-craft",
    );
  });

  test("glossary, sources, and demos stay unique after merge", async () => {
    const content = await discoverContent();
    expect(content.terms.length).toBeGreaterThan(20);
    expect(content.rules.length).toBeGreaterThan(5);
    expect(new Set(content.terms.map((term) => term.id)).size).toBe(content.terms.length);
    expect(new Set(content.sources.map((source) => source.id)).size).toBe(content.sources.length);
    expect(new Set(content.demos.map((demo) => demo.id)).size).toBe(content.demos.length);
    expect(content.demos.map((demo) => demo.id).sort()).toEqual(
      content.themes.flatMap((theme) => theme.demos.map((demo) => demo.id)).sort(),
    );
  });

  test("every complete theme has guardrail coverage", async () => {
    const content = await discoverContent();
    for (const theme of content.themes) {
      expect(content.rules.some((rule) => rule.themeId === theme.id)).toBe(true);
    }
  });

  test("validateAll passes", async () => {
    const issues = await validateAll();
    expect(issues).toEqual([]);
  });
});

describe("generated outputs", () => {
  test("tokens generate OKLCH variables", async () => {
    const css = await generateTokens();
    expect(css).toContain("--color-bg:");
    expect(css).toContain("oklch(");
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain(':root[data-color-mode="light"]');
    expect(css).toContain(':root[data-color-mode="dark"]');
    expect(css).toContain("--space-4: 4px;");
    expect(css).toContain("--space-8: 8px;");
    expect(css).toContain("--space-16: 16px;");
    expect(css).toContain("--space-24: 24px;");
    expect(css).toContain("--space-32: 32px;");
    expect(css).toContain("--space-40: 40px;");
    expect(css).toContain("--space-48: 48px;");
    expect(css).toContain("--space-64: 64px;");
    expect(css).toContain("--type-h1-size: 20px;");
    expect(css).toContain("--type-h2-size: 16px;");
    expect(css).toContain("--type-body-1-size: 13px;");
    expect(css).toContain("--type-compact-size: 14px;");
    expect(css).toContain("--type-body-2-size: 13px;");
    expect(css).toContain("@media (max-width: 640px)");
    expect(css).toContain("--type-h1-size: 18px;");
    expect(css).not.toContain("--type-h1-size: 21px;");
    expect(css).not.toContain("--type-h2-size: 17px;");
    expect(css).not.toContain("--type-demo-");
    expect(css).toContain("--measure-body: 40em;");
    expect(css).toContain("--duration-fast: 220ms;");
    expect(css).toContain("--duration-slow: 850ms;");
    expect(css).not.toContain("--space-1:");
    expect(css).not.toContain("--space-3:");
    expect(css).not.toContain("--space-7:");
  });

  test("agent outputs are deterministic", async () => {
    const dirA = await mkdtemp(join(tmpdir(), "mimic-agent-a-"));
    const dirB = await mkdtemp(join(tmpdir(), "mimic-agent-b-"));
    try {
      const a = await generateAgentOutputs(dirA);
      const b = await generateAgentOutputs(dirB);
      expect(a).toEqual(b);
      expect(a["rules.json"]).toContain("contrast-aa-text");
      expect(a["llms.txt"]).toContain("01-visual-hierarchy");
      expect(a["llms.txt"]).toContain("spacing-scale");
      expect(a["llms.txt"]).toContain("typography-roles");
      expect(a["llms.txt"]).toContain("CRAP Domain Model");
      expect(a["llms.txt"]).toContain("coupling section = 32px");
      expect(a["llms.txt"]).toContain("inset section = 32px");
      expect(a["llms.txt"]).not.toContain("coupling/inset section = 48px");
      expect(a["rules.json"]).toContain("spacing-scale");
      expect(a["rules.json"]).toContain("typography-roles");
      expect(a["rules.json"]).toContain("crap-proximity-nesting");
      expect(a["rules.json"]).toContain("plannedThemes");
      expect(a["llms.txt"]).toContain("51 ブランドカラーの決め方");
      expect(a["llms.txt"]).not.toContain("/mimic/agent/web-desktop.md");
      expect(a["llms.txt"]).not.toContain("platform file");
      expect(Object.keys(a).sort()).toEqual(["llms.txt", "rules.json"]);
    } finally {
      await rm(dirA, { recursive: true, force: true });
      await rm(dirB, { recursive: true, force: true });
    }
  });
});
