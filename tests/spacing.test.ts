import { describe, expect, test } from "bun:test";
import { checkSpacingCssValue, checkSpacingJsValue } from "../tools/spacing";
import { checkSpacing, scanAstro, scanCss, scanScript } from "../tools/spacing-check";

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

describe("repository spacing", () => {
  test("source files and tokens stay on the 4/8/16/24/32 scale", async () => {
    const issues = await checkSpacing();
    expect(issues).toEqual([]);
  });
});
