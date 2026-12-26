import { describe, expect, test } from "bun:test";
import { checkTypographyCssValue } from "../tools/typography";
import { checkTypography, scanAstro, scanCss, scanScript } from "../tools/typography-check";

describe("typography value rules", () => {
  test("accepts type tokens and inherit", () => {
    expect(checkTypographyCssValue("font-size", "var(--type-h1-size)")).toBeNull();
    expect(checkTypographyCssValue("line-height", "var(--type-body-1-leading)")).toBeNull();
    expect(checkTypographyCssValue("font-weight", "var(--type-h2-weight)")).toBeNull();
    expect(checkTypographyCssValue("letter-spacing", "var(--type-body-2-tracking)")).toBeNull();
    expect(checkTypographyCssValue("font", "inherit")).toBeNull();
    expect(checkTypographyCssValue("font-weight", "inherit")).toBeNull();
  });

  test("rejects raw sizes, leading, weights, and tracking", () => {
    expect(checkTypographyCssValue("font-size", "16px")).toContain("raw typography");
    expect(checkTypographyCssValue("font-size", "1rem")).toContain("raw typography");
    expect(checkTypographyCssValue("line-height", "1.7")).toContain("raw typography");
    expect(checkTypographyCssValue("font-weight", "650")).toContain("raw typography");
    expect(checkTypographyCssValue("letter-spacing", "-0.02em")).toContain("raw typography");
  });
});

describe("typography scanners", () => {
  test("scanCss catches forbidden declarations", () => {
    const issues = scanCss(
      "fixture.css",
      `
      .bad { font-size: 16px; line-height: 1.7; font-weight: 650; letter-spacing: 0.04em; }
      .ok { font-size: var(--type-body-1-size); line-height: var(--type-body-1-leading); }
    `,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("16px");
    expect(values).toContain("1.7");
    expect(values).toContain("650");
    expect(values).toContain("0.04em");
    expect(issues.some((issue) => issue.value.includes("--type-body-1-size"))).toBe(false);
  });

  test("scanAstro reads style blocks and inline attributes", () => {
    const issues = scanAstro(
      "fixture.astro",
      `<style>.card { font-size: 16px; }</style><div style="line-height: 1.7"></div>`,
    );
    expect(issues.map((issue) => issue.value)).toEqual(["16px", "1.7"]);
  });

  test("scanScript reads TSX style objects", () => {
    const issues = scanScript(
      "fixture.tsx",
      `
        export function Demo() {
          return <div style={{ fontSize: "16px", fontWeight: 650, lineHeight: 1.7 }} />;
        }
      `,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("16px");
    expect(values).toContain("650");
    expect(values).toContain("1.7");
  });
});

describe("repository typography", () => {
  test("source files and tokens stay on the compact 4-role system", async () => {
    const issues = await checkTypography();
    expect(issues).toEqual([]);
  });
});
