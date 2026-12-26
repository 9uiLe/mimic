import { describe, expect, test } from "bun:test";
import tokens from "../content/tokens/tokens.json";
import { parseTokens } from "../schema/tokens";
import { createVirtualAnalyzer } from "../tools/ast-program";
import { checkCanonicalPairs, checkCssContrast } from "../tools/contrast-check";
import { scanExemptSource } from "../tools/exempt-scope";
import { checkGuardrails } from "../tools/guardrail-check";
import { scanRawHex } from "../tools/hex-check";
import { scanAstroHtml5, scanTsxHtml5 } from "../tools/html5-check";

const parsedTokens = parseTokens(tokens);

describe("GR-005 before-demo exemption scope", () => {
  test("allows before-demo on a top-level before panel", () => {
    const issues = scanExemptSource(
      "valid-before.tsx",
      `
        export function Demo() {
          return (
            <div data-demo-panel="before" data-spacing-exempt="before-demo">
              Before
            </div>
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("allows a before-gated exemption that tracks the panel union", () => {
    const issues = scanExemptSource(
      "gated-panel.tsx",
      `
        function Panel({ panel }: { panel: "before" | "after" }) {
          const before = panel === "before";
          return (
            <div
              data-demo-panel={panel}
              data-spacing-exempt={before ? "before-demo" : undefined}
            />
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("forbids before-demo inside an After panel", () => {
    const issues = scanExemptSource(
      "after-panel.tsx",
      `
        export function Demo() {
          return <div data-demo-panel="after" data-spacing-exempt="before-demo" />;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("after"))).toBe(true);
  });

  test("forbids before-demo inside an After branch", () => {
    const issues = scanExemptSource(
      "after-branch.tsx",
      `
        export function Demo({ isAfter }: { isAfter: boolean }) {
          return isAfter ? <div data-spacing-exempt="before-demo" /> : <div />;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("After branch"))).toBe(true);
  });

  test("forbids before-demo inside a nested before panel", () => {
    const issues = scanExemptSource(
      "nested-before.tsx",
      `
        export function Demo() {
          return (
            <div data-demo-panel="before">
              <div data-demo-panel="before" data-typography-exempt="before-demo" />
            </div>
          );
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("nested"))).toBe(true);
  });

  test("fails closed when the exemption value cannot be resolved", () => {
    const issues = scanExemptSource(
      "dynamic-exempt.tsx",
      `
        export function Demo({ flag }: { flag: string }) {
          return <div data-demo-panel="before" data-spacing-exempt={flag} />;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("could not be statically resolved"))).toBe(
      true,
    );
  });

  test("resolves imported exemption aliases through the TypeChecker", () => {
    const analyzer = createVirtualAnalyzer({
      "flags.ts": `export const BEFORE_EXEMPT = "before-demo";`,
      "alias-demo.tsx": `
        import { BEFORE_EXEMPT } from "./flags";
        export function Demo() {
          return <div data-demo-panel="before" data-spacing-exempt={BEFORE_EXEMPT} />;
        }
      `,
    });
    const source = analyzer.program.getSourceFile(
      analyzer.files.find((file) => file.endsWith("alias-demo.tsx")) ?? "",
    );
    expect(source).toBeDefined();
    const issues = scanExemptSource("alias-demo.tsx", source?.text ?? "", analyzer);
    expect(issues).toEqual([]);
  });
});

describe("GR-005 raw hex ban", () => {
  test("rejects raw hex colors in TSX style and attributes", () => {
    const issues = scanRawHex(
      "hex-demo.tsx",
      `
        export function Demo() {
          return (
            <div style={{ color: "#fff", border: "1px solid #ccc" }}>
              <span style={{ background: "#1a2b3c" }} />
            </div>
          );
        }
      `,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("#fff");
    expect(values).toContain("#ccc");
    expect(values).toContain("#1a2b3c");
  });

  test("allows URL fragments, anchors, and non-color hash text", () => {
    const issues = scanRawHex(
      "anchors.tsx",
      `
        export function Demo() {
          return (
            <div>
              <a href="#settings">Settings</a>
              <a href="#section-id">Section</a>
              <p>PR #142 がマージされました</p>
            </div>
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("allows hex literals in tokens.ts", () => {
    expect(scanRawHex("tokens.ts", `export const accent = "#1a2b3c";`)).toEqual([]);
  });

  test("fails closed when a color attribute cannot be resolved", () => {
    const issues = scanRawHex(
      "dynamic-color.tsx",
      `
        export function Demo({ paint }: { paint: string }) {
          return <a href="#swatch" style={{ color: paint }}>Swatch</a>;
        }
      `,
    );
    expect(
      issues.some(
        (issue) =>
          issue.message.includes("could not be statically resolved") || issue.value === "#112233",
      ),
    ).toBe(true);
  });
});

describe("GR-004 static contrast and HTML5", () => {
  test("canonical token pairs meet WCAG AA in light and dark", () => {
    expect(checkCanonicalPairs(parsedTokens)).toEqual([]);
  });

  test("flags a remapped pair that falls below WCAG AA", () => {
    const issues = checkCssContrast(
      "low-contrast.css",
      `
        .bad {
          color: var(--color-bg);
          background: var(--color-bg);
        }
      `,
      parsedTokens,
    );
    expect(issues.some((issue) => issue.message.includes("contrast"))).toBe(true);
  });

  test("accepts valid dl grouping and rejects invalid direct children", () => {
    expect(
      scanTsxHtml5(
        "valid-dl.tsx",
        `
          export function Demo() {
            return (
              <dl>
                <div>
                  <dt>Term</dt>
                  <dd>Definition</dd>
                </div>
              </dl>
            );
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanTsxHtml5(
        "invalid-dl.tsx",
        `
          export function Demo() {
            return (
              <dl>
                <p>Not a description term</p>
              </dl>
            );
          }
        `,
      ).some((issue) => issue.message.includes("<p>")),
    ).toBe(true);
    expect(
      scanAstroHtml5("invalid-dl.astro", `<dl><span>bad</span></dl>`).some((issue) =>
        issue.message.includes("<span>"),
      ),
    ).toBe(true);
  });
});

describe("repository guardrails", () => {
  test("GR-004 and GR-005 static checks pass on the current tree", async () => {
    const { issues, timing } = await checkGuardrails();
    expect(issues).toEqual([]);
    expect(timing.totalMs).toBeGreaterThan(0);
  });
});
