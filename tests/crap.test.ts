import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import type { LayoutNode } from "../schema/crap";
import { validateArchetypeSlots, validateLayoutTree } from "../schema/layout";
import { checkArchetypeMarkup, checkCrap } from "../tools/crap-check";
import { compileCrapCss } from "../tools/layout-compiler";

describe("CRAP static invariants", () => {
  test("rejects multiple focal items on one screen", () => {
    const tree: LayoutNode = {
      crapScreen: true,
      coupling: "section",
      children: [{ salience: "focal" }, { salience: "focal" }],
    };
    const issues = validateLayoutTree(tree);
    expect(issues.some((issue) => issue.code === "crap.contrast.focal")).toBe(true);
  });

  test("rejects innerGap >= outerGap", () => {
    const tree: LayoutNode = {
      coupling: "group",
      children: [{ coupling: "group" }, { coupling: "cluster" }],
    };
    const issues = validateLayoutTree(tree);
    expect(issues.some((issue) => issue.code === "crap.proximity.nesting")).toBe(true);
  });

  test("accepts strictly smaller inner coupling", () => {
    const tree: LayoutNode = {
      coupling: "section",
      children: [{ coupling: "cluster", children: [{ coupling: "group" }] }],
    };
    expect(validateLayoutTree(tree)).toEqual([]);
  });

  test("rejects invalid archetype slots and order", () => {
    expect(validateArchetypeSlots("LearningHubCard", ["title", "status"]).length).toBeGreaterThan(
      0,
    );
    expect(checkArchetypeMarkup("LearningHubCard", ["status", "hero"]).length).toBeGreaterThan(0);
    expect(validateArchetypeSlots("LearningHubCard", ["status", "title", "summary"])).toEqual([]);
  });

  test("compiled CSS maps every CRAP primitive", async () => {
    const crapPath = join(import.meta.dir, "../site/src/styles/crap.css");
    const existed = await Bun.file(crapPath).exists();
    const before = existed ? await Bun.file(crapPath).text() : "";
    const css = compileCrapCss();
    if (existed) expect(await Bun.file(crapPath).text()).toBe(before);
    else expect(await Bun.file(crapPath).exists()).toBe(false);
    expect(css).toContain('[data-coupling="atom"]');
    expect(css).toContain('[data-inset="section"]');
    expect(css).toContain('[data-salience="focal"]');
    expect(css).toContain("var(--type-h1-size)");
    expect(css).toContain("var(--type-h2-size)");
    expect(css).toContain("var(--type-body-1-size)");
    expect(css).toContain("var(--type-body-2-size)");
    expect(css).toContain("var(--measure-body)");
    expect(css).toContain('[data-axis="lane-matrix"]');
    expect(css).toContain("grid-template-columns: 1fr 1fr");
  });

  test("repository CRAP check passes", async () => {
    const issues = await checkCrap();
    expect(issues).toEqual([]);
  });
});
