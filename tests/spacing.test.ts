import { describe, expect, test } from "bun:test";
import { checkSpacingCssValue, checkSpacingJsValue } from "../tools/spacing";
import {
  checkSpacing,
  collectRoleTargetsFromSources,
  scanAstro,
  scanCss,
  scanScript,
} from "../tools/spacing-check";

describe("spacing value rules", () => {
  test("accepts scale px, zero, tokens, and horizontal auto", () => {
    expect(checkSpacingCssValue("padding", "16px")).toBeNull();
    expect(checkSpacingCssValue("padding", "8px 16px")).toBeNull();
    expect(checkSpacingCssValue("margin", "0")).toBeNull();
    expect(checkSpacingCssValue("margin", "0 auto")).toBeNull();
    expect(checkSpacingCssValue("margin-inline", "auto")).toBeNull();
    expect(checkSpacingCssValue("gap", "var(--space-8)")).toBeNull();
    expect(checkSpacingCssValue("row-gap", "var(--space-24)")).toBeNull();
    expect(checkSpacingJsValue("paddingInline", 16)).toBeNull();
    expect(checkSpacingJsValue("marginBlock", 0)).toBeNull();
  });

  test("rejects out-of-scale px, rem, and functions", () => {
    expect(checkSpacingCssValue("padding", "12px")).toContain("outside the spacing scale");
    expect(checkSpacingCssValue("margin-top", "20px")).toContain("outside the spacing scale");
    expect(checkSpacingCssValue("gap", "32px")).toBeNull();
    expect(checkSpacingCssValue("gap", "var(--space-32)")).toBeNull();
    expect(checkSpacingCssValue("gap", "48px")).toBeNull();
    expect(checkSpacingCssValue("gap", "56px")).toContain("outside the spacing scale");
    expect(checkSpacingCssValue("gap", "var(--space-48)")).toBeNull();
    expect(checkSpacingCssValue("gap", "var(--space-56)")).toContain("is not one of");
    expect(checkSpacingCssValue("gap", "40px")).toBeNull();
    expect(checkSpacingCssValue("gap", "36px")).toContain("outside the spacing scale");
    expect(checkSpacingCssValue("padding", "0.75rem")).toContain("relative units");
    expect(checkSpacingCssValue("padding", "clamp(8px, 2vw, 16px)")).toContain("function");
    expect(checkSpacingCssValue("margin", "calc(16px + 4px)")).toContain("function");
    expect(checkSpacingCssValue("padding", "10%")).toContain("relative units");
  });

  test("rejects auto outside horizontal centering", () => {
    expect(checkSpacingCssValue("margin-top", "auto")).toContain("horizontal centering");
    expect(checkSpacingCssValue("margin", "auto")).toContain("horizontal centering");
    expect(checkSpacingCssValue("padding", "auto")).toContain("horizontal centering");
    expect(checkSpacingCssValue("gap", "auto")).toContain("horizontal centering");
  });
});

describe("spacing scanners", () => {
  test("scanCss catches forbidden declarations", () => {
    const issues = scanCss(
      "fixture.css",
      `
      .bad { padding: 12px; margin-top: 20px; gap: 36px; }
      .rem { padding: 0.75rem; }
      .ok { padding: 16px; margin-inline: auto; gap: var(--space-8); }
      .section { gap: 32px; }
      .legacy { gap: 56px; }
    `,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("12px");
    expect(values).toContain("20px");
    expect(values).toContain("36px");
    expect(values).toContain("0.75rem");
    expect(values).toContain("56px");
    expect(issues.some((issue) => issue.value === "16px")).toBe(false);
    expect(issues.some((issue) => issue.value === "32px")).toBe(false);
  });

  test("scanAstro reads all four style channels", () => {
    const issues = scanAstro(
      "fixture.astro",
      `<style>.card { padding: 10px; }</style>
<div style="margin-top: 12px"></div>
<div style={{ padding: "14px" }}></div>
<div style={\`gap: 18px\`}></div>`,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("10px");
    expect(values).toContain("12px");
    expect(values).toContain("14px");
    expect(values).toContain("18px");
  });

  test("scanScript detects spacing after comments and in After branches", () => {
    const issues = scanScript(
      "fixture.tsx",
      `
        export function Demo() {
          // gap note
          return (
            <div>
              <div data-demo-panel="before">
                <div data-spacing-exempt="before-demo" style={{ padding: "12px" }} />
              </div>
              {false ? <span /> : <span style={{ marginTop: 20 }} />}
            </div>
          );
        }
      `,
    );
    expect(issues.map((issue) => issue.value)).toContain("20");
    expect(issues.some((issue) => issue.value === "12px")).toBe(false);
  });

  test("scanScript reads TSX style objects and logical properties", () => {
    const issues = scanScript(
      "fixture.tsx",
      `
        export function Demo() {
          return (
            <div style={{ padding: "12px", marginTop: 20, gap: "0.75rem", paddingInline: "16px" }} />
          );
        }
      `,
      true,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("12px");
    expect(values).toContain("20");
    expect(values).toContain("0.75rem");
    expect(values).not.toContain("16px");
  });
});

describe("spacing rules (SR-01 & SR-04)", () => {
  test("rejects non-demo margin other than 0 or auto, allows 0/auto/scroll-margin/demo-scoped", () => {
    const bad = scanCss("site/src/styles/global.css", ".card { margin-top: var(--space-16); }");
    expect(bad.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const ok = scanCss(
      "site/src/styles/global.css",
      [
        ".wrap { margin-inline: auto; margin-top: 0; scroll-margin-top: 8rem; }",
        "[data-demo-id] .swatch { margin-right: var(--space-8); }",
      ].join("\n"),
    );
    expect(ok).toEqual([]);
  });

  test("rejects CSS overrides of data-coupling gap or data-inset padding outside demos", () => {
    const badCoupling = scanCss(
      "site/src/styles/global.css",
      '#terms > dl[data-coupling="group"] { gap: var(--space-24); }',
    );
    expect(badCoupling.some((issue) => issue.message.includes("Rule 4"))).toBe(true);

    const badInset = scanCss(
      "site/src/styles/global.css",
      '.card[data-inset="group"] { padding: var(--space-24); }',
    );
    expect(badInset.some((issue) => issue.message.includes("Rule 4"))).toBe(true);

    const demoOk = scanCss(
      "site/src/styles/global.css",
      '[data-demo-id] [data-coupling="section"] { gap: var(--space-32); }',
    );
    expect(demoOk).toEqual([]);

    const roleTargets = collectRoleTargetsFromSources([
      {
        rel: "site/src/pages/themes/[slug].astro",
        source:
          '<div class="theme-article" data-coupling="section"><a class="pager-card" data-inset="group"></a><nav class="ref-index ref-index-links" data-layout="row" data-coupling="pair"></nav></div>',
      },
    ]);
    const badClassGap = scanCss(
      "site/src/styles/global.css",
      ".theme-article { gap: var(--space-32); }",
      roleTargets,
    );
    expect(badClassGap.some((issue) => issue.message.includes("Rule 4"))).toBe(true);

    const badClassPad = scanCss(
      "site/src/styles/global.css",
      ".theme-pager .pager-card { padding: var(--space-16); }",
      roleTargets,
    );
    expect(badClassPad.some((issue) => issue.message.includes("Rule 4"))).toBe(true);

    const jf03Ok = scanCss(
      "site/src/styles/global.css",
      '.ref-index.ref-index-links[data-layout="row"] { display: grid; column-gap: var(--space-16); row-gap: var(--space-8); }',
      roleTargets,
    );
    expect(jf03Ok).toEqual([]);
  });
});

describe("repository spacing", () => {
  test("source files and tokens stay on the 4/8/16/24/32 scale", async () => {
    const issues = await checkSpacing();
    expect(issues).toEqual([]);
  });

  test("rejects CSS class gap without data-coupling unless explicitly allowlisted with pinned value and media (SR-09)", () => {
    const bad = scanCss("site/src/styles/global.css", ".custom-box { gap: var(--space-16); }");
    expect(bad.some((issue) => issue.message.includes("without data-coupling"))).toBe(true);

    const badThemeLayoutVal = scanCss(
      "site/src/styles/global.css",
      ".theme-layout { gap: var(--space-64); }",
    );
    expect(badThemeLayoutVal.some((issue) => issue.message.includes("without data-coupling"))).toBe(
      true,
    );

    const badEngOutsideMedia = scanCss(
      "site/src/styles/global.css",
      ".eng-table { gap: var(--space-8); }",
    );
    expect(
      badEngOutsideMedia.some((issue) => issue.message.includes("without data-coupling")),
    ).toBe(true);

    const okAllowlist = scanCss(
      "site/src/styles/global.css",
      [
        ".theme-layout { gap: var(--space-32); }",
        ".role-badge, .status-badge { gap: var(--space-8); }",
        "@media (max-width: 640px) { .eng-table { gap: var(--space-8); } .eng-table tbody td { gap: var(--space-4); } }",
        "article.demo { gap: 0; }",
        '.ref-index.ref-index-links[data-layout="row"] { display: grid; column-gap: var(--space-16); row-gap: var(--space-8); }',
      ].join("\n"),
    );
    expect(okAllowlist).toEqual([]);
  });

  test("rejects non-demo margin in inline styles and scripts while allowing 0/auto and demos (SR-09)", () => {
    const badAstroInline = scanAstro(
      "site/src/pages/sample.astro",
      '<div style={{ marginTop: "var(--space-16)" }}></div>',
    );
    expect(badAstroInline.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const badTsx = scanScript(
      "site/src/components/Sample.tsx",
      "export function S() { return <div style={{ marginBottom: 16 }} />; }",
      true,
    );
    expect(badTsx.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const badScript = scanScript(
      "site/src/lib/sample.ts",
      'export function f(el: HTMLElement) { el.style.marginTop = "var(--space-8)"; }',
      false,
    );
    expect(badScript.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const badCssTextSet = scanScript(
      "site/src/lib/a.ts",
      'export function f(el: HTMLElement) { el.style.cssText = "margin-top: var(--space-8)"; }',
      false,
    );
    expect(badCssTextSet.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const badCssTextAppend = scanScript(
      "site/src/lib/a.ts",
      'export function f(el: HTMLElement) { el.style.cssText += "; margin-bottom: var(--space-8)"; }',
      false,
    );
    expect(badCssTextAppend.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const badSetAttr = scanScript(
      "site/src/lib/a.ts",
      'export function f(el: HTMLElement) { el.setAttribute("style", "margin-top: var(--space-8)"); }',
      false,
    );
    expect(badSetAttr.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const badObjAssign = scanScript(
      "site/src/lib/a.ts",
      'export function f(el: HTMLElement) { Object.assign(el.style, { marginTop: "var(--space-8)" }); }',
      false,
    );
    expect(badObjAssign.some((issue) => issue.message.includes("Rule 1"))).toBe(true);

    const badAstroScript = scanAstro(
      "site/src/pages/sample.astro",
      '<script>const el = document.body; el.style.cssText = "margin-top: var(--space-8)"; el.setAttribute("style", "margin-bottom: var(--space-8)"); Object.assign(el.style, { marginTop: "var(--space-8)" });</script>',
    );
    expect(badAstroScript.filter((issue) => issue.message.includes("Rule 1")).length).toBe(3);

    const okScriptZeroAuto = scanScript(
      "site/src/lib/a.ts",
      'export function f(el: HTMLElement) { el.style.cssText = "margin: 0 auto"; el.setAttribute("style", "margin-inline: auto"); Object.assign(el.style, { marginTop: 0 }); }',
      false,
    );
    expect(okScriptZeroAuto).toEqual([]);

    const okDemoScript = scanScript(
      "content/themes/01-sample/demos/SampleDemo.tsx",
      'export function f(el: HTMLElement) { el.style.cssText = "margin-top: var(--space-8)"; el.setAttribute("style", "margin-top: var(--space-8)"); Object.assign(el.style, { marginTop: "var(--space-8)" }); }',
      true,
    );
    expect(okDemoScript).toEqual([]);

    const okZeroAuto = scanScript(
      "site/src/components/Sample.tsx",
      'export function S() { return <div style={{ margin: 0, marginInline: "auto" }} />; }',
      true,
    );
    expect(okZeroAuto).toEqual([]);

    const okDemo = scanScript(
      "content/themes/01-sample/demos/SampleDemo.tsx",
      "export function D() { return <div style={{ marginTop: 16 }} />; }",
      true,
    );
    expect(okDemo).toEqual([]);
  });
});
