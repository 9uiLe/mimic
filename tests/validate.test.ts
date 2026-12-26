import { describe, expect, test } from "bun:test";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { curriculum } from "../content/curriculum";
import { terms } from "../content/glossary/terms";
import { rules } from "../content/guardrails/rules";
import { generateAgentOutputs } from "../tools/generate-agent";
import { generateTokens } from "../tools/generate-tokens";
import { validateAll } from "../tools/validate";

describe("content validation", () => {
  test("curriculum registers 50 themes and 5 pilots", () => {
    expect(curriculum.themes).toHaveLength(50);
    expect(curriculum.phases).toHaveLength(11);
    expect(curriculum.themes.filter((theme) => theme.status === "complete")).toHaveLength(5);
    expect(curriculum.themes.filter((theme) => theme.status === "planned")).toHaveLength(45);
  });

  test("glossary and rules are populated", () => {
    expect(terms.length).toBeGreaterThan(20);
    expect(rules.length).toBeGreaterThan(5);
  });

  test("validateAll passes", async () => {
    const issues = await validateAll();
    expect(issues).toEqual([]);
  });
});

describe("generated outputs", () => {
  test("tokens generate OKLCH variables", async () => {
    const tokensPath = join(import.meta.dir, "../site/src/styles/tokens.css");
    const existed = await Bun.file(tokensPath).exists();
    const before = existed ? await Bun.file(tokensPath).text() : "";
    const css = await generateTokens();
    if (existed) expect(await Bun.file(tokensPath).text()).toBe(before);
    else expect(await Bun.file(tokensPath).exists()).toBe(false);
    expect(css).toContain("--color-bg:");
    expect(css).toContain("oklch(");
    expect(css).toContain("--space-4: 4px;");
    expect(css).toContain("--space-8: 8px;");
    expect(css).toContain("--space-16: 16px;");
    expect(css).toContain("--space-24: 24px;");
    expect(css).toContain("--space-32: 32px;");
    expect(css).toContain("--type-h1-size: 24px;");
    expect(css).toContain("--type-h2-size: 18px;");
    expect(css).toContain("--type-body-1-size: 15px;");
    expect(css).toContain("--type-body-2-size: 12px;");
    expect(css).toContain("--measure-body: 40em;");
    expect(css).not.toContain("--space-1:");
    expect(css).not.toContain("--space-3:");
    expect(css).not.toContain("--space-7:");
  });

  test("agent outputs are deterministic", async () => {
    const dirA = await mkdtemp(join(tmpdir(), "mimic-agent-a-"));
    const dirB = await mkdtemp(join(tmpdir(), "mimic-agent-b-"));
    const a = await generateAgentOutputs(dirA);
    const b = await generateAgentOutputs(dirB);
    expect(a).toEqual(b);
    expect(a["rules.json"]).toContain("contrast-aa-text");
    expect(a["llms.txt"]).toContain("01-visual-hierarchy");
    expect(a["llms.txt"]).toContain("spacing-scale");
    expect(a["llms.txt"]).toContain("typography-roles");
    expect(a["llms.txt"]).toContain("CRAP Domain Model");
    expect(a["rules.json"]).toContain("spacing-scale");
    expect(a["rules.json"]).toContain("typography-roles");
    expect(a["rules.json"]).toContain("crap-proximity-nesting");
    expect(a["rules.json"]).toContain("plannedThemes");
    expect(a["web-desktop.md"]).toContain("対象外");
  });
});
