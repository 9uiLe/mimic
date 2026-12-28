import { describe, expect, test } from "bun:test";
import type { LayoutNode } from "../schema/crap";
import { validateArchetypeSlots, validateLayoutTree } from "../schema/layout";
import {
  checkArchetypeMarkup,
  checkCompiledCss,
  checkCrap,
  checkTemplateHeadingWrapping,
  checkTemplateRule5,
} from "../tools/crap-check";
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

  test("compiled CSS maps every CRAP primitive", () => {
    const css = compileCrapCss();
    expect(css).toContain('[data-coupling="atom"]');
    expect(css).toContain('[data-coupling="section"] {\n  gap: var(--space-32);');
    expect(css).toContain('[data-demo-id] [data-coupling="section"] {\n  gap: var(--space-32);');
    expect(css).toContain("h3 + p");
    expect(css).toContain('[data-inset="section"] {\n  padding: var(--space-32);');
    expect(css).toContain('[data-inset="group"] {\n  padding: var(--space-16);');
    expect(css).toContain('[data-inset="cluster"] {\n  padding: var(--space-24);');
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

  test("detects unwrapped h3 + p siblings (Rule 3)", () => {
    const bad = checkTemplateHeadingWrapping(
      "sample.astro",
      "<section><h2>Title</h2><h3>A</h3><p>Body A</p><h3>B</h3><p>Body B</p></section>",
    );
    expect(bad.some((i) => i.code === "crap.proximity.unwrapped-heading")).toBe(true);

    const ok = checkTemplateHeadingWrapping(
      "sample.astro",
      '<section><h2>Title</h2><div data-coupling="cluster"><div data-coupling="pair"><h3>A</h3><p>Body A</p></div><div data-coupling="pair"><h3>B</h3><p>Body B</p></div></div></section>',
    );
    expect(ok).toEqual([]);
  });

  test("enforces Rule 5 inter-item > intra-item while excluding heading wrappers", () => {
    const okStrictlyWider = checkTemplateRule5(
      "sample.astro",
      '<div data-coupling="cluster"><div data-coupling="group"><p>A</p></div><div data-coupling="group"><p>B</p></div></div>',
    );
    expect(okStrictlyWider).toEqual([]);

    const okSectionOverCluster = checkTemplateRule5(
      "sample.astro",
      '<div data-coupling="section"><div data-coupling="cluster"><p>A</p></div><div data-coupling="cluster"><p>B</p></div></div>',
    );
    expect(okSectionOverCluster).toEqual([]);

    const badEqual = checkTemplateRule5(
      "sample.astro",
      '<div data-coupling="group"><div data-coupling="group"><p>A</p></div><div data-coupling="group"><p>B</p></div></div>',
    );
    expect(badEqual.some((i) => i.code === "crap.proximity.rule5")).toBe(true);

    const badNarrower = checkTemplateRule5(
      "sample.astro",
      '<div data-coupling="group"><div data-coupling="cluster"><p>A</p></div><div data-coupling="cluster"><p>B</p></div></div>',
    );
    expect(badNarrower.some((i) => i.code === "crap.proximity.rule5")).toBe(true);

    const okHeading = checkTemplateRule5(
      "sample.astro",
      '<section data-coupling="group"><h2>Terms</h2><dl data-coupling="cluster"><div data-coupling="atom"><dt>T</dt><dd>D</dd></div><div data-coupling="atom"><dt>T2</dt><dd>D2</dd></div></dl></section>',
    );
    expect(okHeading).toEqual([]);

    const badAfterHeading = checkTemplateRule5(
      "sample.astro",
      '<section data-coupling="group"><h2>Items</h2><div data-coupling="group"><p>A</p></div><div data-coupling="group"><p>B</p></div></section>',
    );
    expect(badAfterHeading.some((i) => i.code === "crap.proximity.rule5")).toBe(true);

    const okDifferentKinds = checkTemplateRule5(
      "sample.astro",
      '<section data-coupling="group"><h2>Themes</h2><div class="ref-toolbar platform-ref-toolbar" data-coupling="cluster"></div><div class="ref-groups" data-coupling="cluster"></div></section>',
    );
    expect(okDifferentKinds).toEqual([]);

    const badSameClass = checkTemplateRule5(
      "sample.astro",
      '<section data-coupling="group"><h2>Items</h2><div class="item" data-coupling="group"><p>A</p></div><div class="item" data-coupling="group"><p>B</p></div></section>',
    );
    expect(badSameClass.some((i) => i.code === "crap.proximity.rule5")).toBe(true);
  });

  test("rejects compiled CRAP CSS that emits non-demo margin (crap.compiler.margin)", () => {
    const base = compileCrapCss();
    const polluted = `${base}\n[data-coupling="cluster"] > * + * { margin-block-start: var(--space-16); }\n`;
    const issues = checkCompiledCss(polluted);
    expect(issues.some((i) => i.code === "crap.compiler.margin")).toBe(true);
  });

  test("repository CRAP check passes", async () => {
    const issues = await checkCrap();
    expect(issues).toEqual([]);
  });

  test("scans .tsx components for unwrapped h3 and Rule 5 violations (SR-09)", () => {
    const badHeading = checkTemplateHeadingWrapping(
      "site/src/components/BadHeading.tsx",
      `export function Bad() {
        return (
          <section data-coupling="group">
            <h3>First</h3>
            <p>Body</p>
            <h3>Second</h3>
            <p>More</p>
          </section>
        );
      }`,
    );
    expect(badHeading.some((issue) => issue.code === "crap.proximity.unwrapped-heading")).toBe(
      true,
    );

    const badRule5 = checkTemplateRule5(
      "site/src/components/BadList.tsx",
      `export function Bad({ items }: { items: string[] }) {
        return (
          <div className="list" data-coupling="group">
            {items.map((item) => (
              <div key={item} className="row" data-coupling="group">
                <span>{item}</span>
              </div>
            ))}
          </div>
        );
      }`,
    );
    expect(badRule5.some((issue) => issue.code === "crap.proximity.rule5")).toBe(true);

    const okTsx = checkTemplateRule5(
      "site/src/components/OkPanel.tsx",
      `export function Ok({ items }: { items: string[] }) {
        return (
          <div className="lane-grid" data-layout="grid" data-coupling="group">
            {items.map((item) => (
              <div key={item} className="lane-block" data-coupling="pair">
                <span>{item}</span>
              </div>
            ))}
          </div>
        );
      }`,
    );
    expect(okTsx).toEqual([]);
  });
});
