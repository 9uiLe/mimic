import { describe, expect, test } from "bun:test";
import {
  checkTypographyCssValue,
  renderedRoleTuples,
  typographyTupleAllowed,
} from "../tools/typography";
import {
  checkTypography,
  scanAstro,
  scanCss,
  scanDemoTypeTokens,
  scanRecipeSpecimenScope,
  scanScript,
} from "../tools/typography-check";

describe("typography value rules", () => {
  test("accepts matching type tokens and inherit", () => {
    expect(checkTypographyCssValue("font-size", "var(--type-h1-size)")).toBeNull();
    expect(checkTypographyCssValue("font-size", "var(--type-compact-size)")).toBeNull();
    expect(checkTypographyCssValue("line-height", "var(--type-body-1-leading)")).toBeNull();
    expect(checkTypographyCssValue("font-weight", "var(--type-h2-weight)")).toBeNull();
    expect(checkTypographyCssValue("letter-spacing", "var(--type-body-2-tracking)")).toBeNull();
    expect(checkTypographyCssValue("font", "inherit")).toBeNull();
    expect(checkTypographyCssValue("font-weight", "inherit")).toBeNull();
  });

  test("rejects cross-property tokens, font shorthand tokens, and raw values", () => {
    expect(checkTypographyCssValue("font-size", "var(--type-h1-weight)")).toContain(
      "raw typography",
    );
    expect(checkTypographyCssValue("font", "var(--type-h1-size)")).toContain("raw typography");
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

  test("scanAstro reads style blocks, objects, and template styles", () => {
    const issues = scanAstro(
      "fixture.astro",
      `---
const title = "x";
---
<style>.card { font-size: 16px; }</style>
<div style="line-height: 1.7"></div>
<div style={{ fontSize: "21px" }}></div>
<div style={\`font-size: 22px\`}></div>`,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("16px");
    expect(values).toContain("1.7");
    expect(values).toContain("21px");
    expect(values).toContain("22px");
  });

  test("scanScript reads TSX style objects, JSX attrs, comments, and After branches", () => {
    const issues = scanScript(
      "fixture.tsx",
      `
        export function Demo() {
          const before = true;
          return (
            <div>
              <div data-typography-exempt="before-demo" style={{ fontSize: "16px" }} />
              {/* keep */}
              <div style={{ fontSize: "16px", fontWeight: 650, lineHeight: 1.7 }} />
              <svg><text fontSize={16}>x</text></svg>
              {before ? <p>Before</p> : <p style={{ fontSize: "22px" }}>After</p>}
            </div>
          );
        }
      `,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("16px");
    expect(values).toContain("650");
    expect(values).toContain("1.7");
    expect(values).toContain("16");
    expect(values).toContain("22px");
    const after = issues.find((issue) => issue.value === "22px");
    expect(after?.line).toBeGreaterThan(1);
    const commented = issues.find((issue) => issue.value === "650");
    expect(commented?.line).toBe(8);
  });
});

describe("rendered typography role tuples", () => {
  const tuples = renderedRoleTuples();
  const mobileTuples = renderedRoleTuples("mobile");
  const h1 = tuples.find((tuple) => tuple.fontSize === 20);
  const h2 = tuples.find((tuple) => tuple.fontSize === 16);
  const body1 = tuples.find(
    (tuple) => tuple.fontSize === 13 && tuple.fontWeight === 400 && tuple.lineHeight === 13 * 1.7,
  );
  const compact = body1 ? { ...body1, fontWeight: 600 } : undefined;
  const heading3 = tuples.find((tuple) => tuple.fontSize === 14 && tuple.fontWeight === 600);
  const mobileBody1 = mobileTuples.find(
    (tuple) => tuple.fontSize === 13 && tuple.fontWeight === 400 && tuple.lineHeight === 13 * 1.7,
  );
  const mobileH1 = mobileTuples.find((tuple) => tuple.fontSize === 18);
  const mobileH2 = mobileTuples.find((tuple) => tuple.fontSize === 16);

  test("accepts exact role tuples and scoped emphasis at weight 600", () => {
    expect(h1 && typographyTupleAllowed(h1, { emphasis: false })).toBe(true);
    expect(h2 && typographyTupleAllowed(h2, { emphasis: false })).toBe(true);
    expect(
      h2 && typographyTupleAllowed({ ...h2, fontWeight: 700 }, { emphasis: false, heading: true }),
    ).toBe(true);
    expect(body1 && typographyTupleAllowed(body1, { emphasis: false })).toBe(true);
    expect(compact && typographyTupleAllowed(compact, { emphasis: true, allowed: tuples })).toBe(
      true,
    );
    expect(compact && typographyTupleAllowed(compact, { emphasis: false, allowed: tuples })).toBe(
      false,
    );
    expect(body1 && typographyTupleAllowed({ ...body1, fontWeight: 600 }, { emphasis: true })).toBe(
      true,
    );
  });

  test("accepts 13px body-1 and keeps h1/h2 larger than body on desktop and mobile", () => {
    expect(
      mobileBody1 &&
        typographyTupleAllowed(mobileBody1, {
          emphasis: false,
          allowed: mobileTuples,
          viewport: "mobile",
        }),
    ).toBe(true);
    expect(
      mobileH1 &&
        typographyTupleAllowed(mobileH1, {
          emphasis: false,
          allowed: mobileTuples,
          viewport: "mobile",
        }),
    ).toBe(true);
    expect(
      mobileH2 &&
        typographyTupleAllowed(
          { ...mobileH2, fontWeight: 700 },
          { emphasis: false, heading: true, allowed: mobileTuples, viewport: "mobile" },
        ),
    ).toBe(true);
    expect(heading3 && typographyTupleAllowed(heading3, { emphasis: false })).toBe(true);
    expect(mobileTuples.some((tuple) => tuple.fontSize === 14)).toBe(true);
    expect(mobileTuples.some((tuple) => tuple.fontSize === 15)).toBe(false);
    expect(mobileTuples.some((tuple) => tuple.fontSize === 16)).toBe(true);
    expect(mobileTuples.some((tuple) => tuple.fontSize === 24)).toBe(false);
    expect(mobileTuples.some((tuple) => tuple.fontSize === 26)).toBe(false);
    expect(tuples.some((tuple) => tuple.fontSize === 15)).toBe(false);
    expect(tuples.some((tuple) => tuple.fontSize === 24)).toBe(false);
    expect(tuples.some((tuple) => tuple.fontSize === 22)).toBe(false);
    expect((h1?.fontSize ?? 0) > (h2?.fontSize ?? 0)).toBe(true);
    expect((h2?.fontSize ?? 0) > (body1?.fontSize ?? 0)).toBe(true);
    expect((mobileH1?.fontSize ?? 0) > (mobileH2?.fontSize ?? 0)).toBe(true);
    expect((mobileH2?.fontSize ?? 0) > (mobileBody1?.fontSize ?? 0)).toBe(true);
    expect((h2?.fontSize ?? 0) > (heading3?.fontSize ?? 0)).toBe(true);
    expect((heading3?.fontSize ?? 0) > (body1?.fontSize ?? 0)).toBe(true);
    expect((h2?.fontSize ?? 0) > (compact?.fontSize ?? 0)).toBe(true);
    expect(body1?.fontSize).toBe(13);
    expect(tuples.filter((tuple) => tuple.fontSize === 13).length).toBeGreaterThanOrEqual(2);
  });

  test("rejects h1/h2 weight 400, body weight 700, and unscoped body weight 600", () => {
    expect(h1 && typographyTupleAllowed({ ...h1, fontWeight: 400 }, { emphasis: false })).toBe(
      false,
    );
    expect(h2 && typographyTupleAllowed({ ...h2, fontWeight: 400 }, { emphasis: false })).toBe(
      false,
    );
    expect(h2 && typographyTupleAllowed({ ...h2, fontWeight: 700 }, { emphasis: false })).toBe(
      false,
    );
    expect(
      body1 && typographyTupleAllowed({ ...body1, fontWeight: 700 }, { emphasis: false }),
    ).toBe(false);
    expect(
      body1 && typographyTupleAllowed({ ...body1, fontWeight: 600 }, { emphasis: false }),
    ).toBe(false);
    expect(h1 && typographyTupleAllowed({ ...h1, fontWeight: 400 }, { emphasis: true })).toBe(
      false,
    );
    expect(
      compact &&
        typographyTupleAllowed(
          { ...compact, fontWeight: 400 },
          { emphasis: false, allowed: tuples },
        ),
    ).toBe(true);
  });
});

describe("repository typography", () => {
  test("source files and tokens stay on the compact 4-role system", async () => {
    const issues = await checkTypography();
    expect(issues).toEqual([]);
  });

  test("rejects demo-specific type tokens and unscoped recipe specimens", () => {
    const demoTokenIssues = scanDemoTypeTokens(
      "site/src/styles/global.css",
      `.demo { font-size: var(--type-demo-heading-size); }`,
    );
    expect(demoTokenIssues.length).toBeGreaterThan(0);
    const recipeOutside = scanRecipeSpecimenScope(
      "content/themes/52-brand-personality-principles/styles.css",
      `[data-theme] p { font-size: var(--type-recipe-size-lg); }`,
    );
    expect(recipeOutside.some((issue) => issue.value.includes("--type-recipe-size-lg"))).toBe(true);
    const recipeInside = scanRecipeSpecimenScope(
      "content/themes/04-typography/styles.css",
      `[data-theme] p { font-size: var(--type-recipe-size-lg); }`,
    );
    expect(recipeInside).toEqual([]);
  });
});
