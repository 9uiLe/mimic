import { describe, expect, test } from "bun:test";
import tokens from "../content/tokens/tokens.json";
import { parseTokens } from "../schema/tokens";
import {
  createVirtualAnalyzer,
  getFileAnalyzer,
  getSharedAnalyzer,
  resetAstProgramCache,
  resetSharedAnalyzerCache,
} from "../tools/ast-program";
import { checkCanonicalPairs, checkCssContrast } from "../tools/contrast-check";
import { scanAstroCoupling, scanTsxCoupling } from "../tools/coupling-check";
import {
  definedPropertiesForFile,
  loadDefinedProperties,
  scanCssVars,
  scanTsxVars,
} from "../tools/css-var-check";
import { scanExemptSource } from "../tools/exempt-scope";
import { checkGuardrails } from "../tools/guardrail-check";
import { scanRawHex } from "../tools/hex-check";
import { scanAstroHtml5, scanTsxHtml5 } from "../tools/html5-check";
import { ROOT } from "../tools/paths";
import { resolveStaticValues } from "../tools/static-resolve";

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

  test("narrows if (before) so panel is before under CFA", () => {
    const issues = scanExemptSource(
      "cfa-before.tsx",
      `
        function Panel({ panel }: { panel: "before" | "after" }) {
          const before = panel === "before";
          if (before) {
            return <div data-demo-panel={panel} data-spacing-exempt="before-demo" />;
          }
          return <div data-demo-panel={panel} />;
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("forbids before-demo in the else branch of if (before)", () => {
    const issues = scanExemptSource(
      "cfa-after.tsx",
      `
        function Panel({ panel }: { panel: "before" | "after" }) {
          const before = panel === "before";
          if (before) {
            return <div data-demo-panel={panel} />;
          }
          return <div data-demo-panel={panel} data-spacing-exempt="before-demo" />;
        }
      `,
    );
    expect(issues.length).toBeGreaterThan(0);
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

  test("forbids a ternary that smuggles before-demo into an After panel", () => {
    const issues = scanExemptSource(
      "after-ternary.tsx",
      `
        export function Demo({ isAfter }: { isAfter: boolean }) {
          return (
            <div
              data-demo-panel="after"
              data-spacing-exempt={isAfter ? "before-demo" : undefined}
            />
          );
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("after"))).toBe(true);
  });

  test("forbids a ternary that places before-demo on the After condition", () => {
    const issues = scanExemptSource(
      "after-condition.tsx",
      `
        export function Demo({ isAfter }: { isAfter: boolean }) {
          return <div data-spacing-exempt={isAfter ? "before-demo" : undefined} />;
        }
      `,
    );
    expect(issues.length).toBeGreaterThan(0);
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

  test("rejects after-polarity ternary exemptions", () => {
    const issues = scanExemptSource(
      "after-polarity.tsx",
      `
        export function Demo({ mode }: { mode: "before" | "after" }) {
          return <div data-spacing-exempt={mode === "after" ? "before-demo" : undefined} />;
        }
      `,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("rejects unconditional ternary exemptions", () => {
    const issues = scanExemptSource(
      "true-ternary.tsx",
      `export function Demo() { return <div data-spacing-exempt={true ? "before-demo" : undefined} />; }`,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("rejects before-demo supplied through a JSX spread", () => {
    const issues = scanExemptSource(
      "spread-exempt.tsx",
      `export function Demo() { return <div {...{ "data-spacing-exempt": "before-demo" }} />; }`,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("allows a resolved JSX spread that cannot supply an exemption", () => {
    const issues = scanExemptSource(
      "spread-safe.tsx",
      `
        export function Demo({ before }: { before: boolean }) {
          return (
            <div
              data-demo-panel="before"
              data-spacing-exempt="before-demo"
              {...(before ? { "data-coupling": "atom" } : {})}
            />
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("rejects Astro exemption expressions", () => {
    const issues = scanExemptSource(
      "exempt.astro",
      `<div data-spacing-exempt={"before-demo"}></div>`,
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

  test("allows hex literals in schema/tokens.ts", () => {
    expect(scanRawHex("schema/tokens.ts", `export const accent = "#1a2b3c";`)).toEqual([]);
    expect(scanRawHex("tokens.ts", `export const accent = "#1a2b3c";`).length).toBeGreaterThan(0);
  });

  test("fails closed when a color attribute cannot be resolved", () => {
    const issues = scanRawHex(
      "dynamic-color.tsx",
      `
        export function Demo({ paint }: { paint: string }) {
          return <div style={{ color: paint }}>Swatch</div>;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("could not be statically resolved"))).toBe(
      true,
    );
    expect(
      scanRawHex(
        "no-hash-dynamic.tsx",
        `export function Demo({ paint }: { paint: string }) { return <div style={{ background: paint }} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      issues.some(
        (issue) =>
          issue.message.includes("could not be statically resolved") || issue.value === "#112233",
      ),
    ).toBe(true);
  });

  test("fails closed on shorthand, spread, and unresolved style expressions", () => {
    expect(
      scanRawHex(
        "shorthand.tsx",
        `export function Demo({ color }: { color: string }) { return <div style={{ color }} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "spread-style.tsx",
        `export function Demo({ extra }: { extra: object }) { return <div style={{ ...extra }} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "style-expr.tsx",
        `export function Demo({ style }: { style: object }) { return <div style={style} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("allows unresolved non-color style values in conditional objects", () => {
    expect(
      scanRawHex(
        "min-width.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: number }) {
            return <div style={cond ? { minWidth: dynamicVal } : undefined} />;
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanRawHex(
        "logical-width.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: number }) {
            return <div style={cond && { width: dynamicVal, height: dynamicVal, padding: dynamicVal }} />;
          }
        `,
      ),
    ).toEqual([]);
  });

  test("fails closed on unresolved color style branches, computed keys, and spreads", () => {
    expect(
      scanRawHex(
        "cond-color.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: string }) {
            return <div style={cond ? { color: dynamicVal } : undefined} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "cond-background.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: string }) {
            return <div style={cond ? { background: dynamicVal } : undefined} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "computed-style.tsx",
        `
          export function Demo({ dynamicKey, val }: { dynamicKey: string; val: string }) {
            return <div style={{ [dynamicKey]: val }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "spread-style-branch.tsx",
        `
          export function Demo({ dynamicSpread }: { dynamicSpread: object }) {
            return <div style={{ ...dynamicSpread }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("allows resolved border templates and pure color helpers", () => {
    expect(
      scanRawHex(
        "border-dashed.tsx",
        `
          export function Demo({ dashed }: { dashed: boolean }) {
            return <div style={{ border: \`1px \${dashed ? "dashed" : "solid"} var(--color-line)\` }} />;
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanRawHex(
        "border-mix.tsx",
        `
          function mix(brand: string, percent: number, other: string): string {
            return \`color-mix(in oklch, \${brand} \${percent}%, \${other})\`;
          }
          export function Demo({ before }: { before: boolean }) {
            const accent = "var(--color-accent)";
            const bg = "var(--color-bg)";
            const line = "var(--color-line)";
            return <div style={{ borderBottom: \`1px solid \${before ? mix(accent, 70, bg) : line}\` }} />;
          }
        `,
      ),
    ).toEqual([]);
  });

  test("flags hex and unresolved interpolations inside border templates", () => {
    expect(
      scanRawHex(
        "border-hex.tsx",
        `
          function paint(): string {
            return "#112233";
          }
          export function Demo({ before }: { before: boolean }) {
            return <div style={{ border: \`1px solid \${before ? paint() : "var(--color-line)"}\` }} />;
          }
        `,
      ).some((issue) => issue.value === "#112233"),
    ).toBe(true);
    expect(
      scanRawHex(
        "border-unknown.tsx",
        `
          export function Demo({ unknownVar }: { unknownVar: string }) {
            return <div style={{ border: \`1px solid \${unknownVar}\` }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("resolves static computed color keys and fail-closes unknown keys", () => {
    expect(
      scanRawHex(
        "computed-color.tsx",
        `export function Demo() { return <div style={{ ["color"]: "#112233" }} />; }`,
      ).some((issue) => issue.value === "#112233"),
    ).toBe(true);
    expect(
      scanRawHex(
        "computed-unknown-key.tsx",
        `
          export function Demo({ keyName }: { keyName: string }) {
            return <div style={{ [keyName]: "var(--color-ink)" }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("resolves helper and const bindings in the nearest lexical scope", () => {
    expect(
      scanRawHex(
        "shadow-inner-function.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            function paint() { return "#" + "ff0000"; }
            return <div style={{ color: paint() }} />;
          }
        `,
      ).some(
        (issue) =>
          issue.value === "#ff0000" || issue.message.includes("could not be statically resolved"),
      ),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-block-arrow.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            {
              const paint = () => "#" + "abcdef";
              return <div style={{ color: paint() }} />;
            }
          }
        `,
      ).some(
        (issue) =>
          issue.value === "#abcdef" || issue.message.includes("could not be statically resolved"),
      ),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-block-template.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            {
              const paint = () => \`#\${"112233"}\`;
              return <div style={{ color: paint() }} />;
            }
          }
        `,
      ).some((issue) => issue.value === "#112233"),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-parameter.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo(paint: () => string) {
            return <div style={{ color: paint() }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-let.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            let paint = () => "var(--color-ink)";
            return <div style={{ color: paint() }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-const-color.tsx",
        `
          const ink = "var(--color-ink)";
          export function Demo() {
            const ink = "#" + "112233";
            return <div style={{ color: ink }} />;
          }
        `,
      ).some(
        (issue) =>
          issue.value === "#112233" || issue.message.includes("could not be statically resolved"),
      ),
    ).toBe(true);
  });

  test("allows const maps and helper returns that cannot produce hex", () => {
    expect(
      scanRawHex(
        "oklch-map.tsx",
        `
          const FILL = { natural: "oklch(0.55 0.12 250)", hard: "oklch(0.9 0.03 250)" } as const;
          export function Demo({ zone }: { zone: "natural" | "hard" }) {
            return <span style={{ background: FILL[zone] }} />;
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanRawHex(
        "helper-color.tsx",
        `
          function statusColor(before: boolean): string {
            return before ? "var(--color-accent)" : "var(--color-success)";
          }
          export function Demo({ before }: { before: boolean }) {
            return <div style={{ color: statusColor(before) }} />;
          }
        `,
      ),
    ).toEqual([]);
  });
});

describe("GR-005 static resolve soundness", () => {
  test("does not pin untyped useState, reassigned let, or other.mode", () => {
    const analyzer = createVirtualAnalyzer({
      "soundness.tsx": `
        import { useState } from "react";
        export function Demo(other: { mode: string }) {
          const [mode] = useState("before");
          let current = "before";
          current = other.mode;
          return mode + current + other.mode;
        }
      `,
    });
    const source = analyzer.program.getSourceFile("/virtual/soundness.tsx");
    expect(source).toBeDefined();
    if (!source) return;
    const seen = new Set<string>();
    const visit = (node: import("typescript").Node) => {
      const text = node.getText(source);
      if (text === "mode" || text === "current" || text === "other.mode") {
        seen.add(text);
        const values = resolveStaticValues(node as import("typescript").Expression, {
          sourceFile: source,
          checker: analyzer.checker,
        });
        expect(values).toBeNull();
      }
      node.forEachChild(visit);
    };
    visit(source);
    expect(seen.has("mode")).toBe(true);
    expect(seen.has("current")).toBe(true);
    expect(seen.has("other.mode")).toBe(true);
  });

  test("invalidates per-file analyzer cache when source changes", () => {
    resetAstProgramCache();
    const first = getFileAnalyzer("cache.tsx", `export const value = "before";`);
    const second = getFileAnalyzer("cache.tsx", `export const value = "after";`);
    expect(first).not.toBe(second);
    expect(second.program.getSourceFile("cache.tsx")?.text).toContain("after");
  });

  test("does not leak virtual files across isolated analyzers", () => {
    const first = createVirtualAnalyzer({ "one.tsx": "export const one = 1;" });
    const second = createVirtualAnalyzer({ "two.tsx": "export const two = 2;" });
    expect(first.program.getSourceFile("/virtual/one.tsx")?.text).toContain("one");
    expect(second.program.getSourceFile("/virtual/two.tsx")?.text).toContain("two");
    expect(second.program.getSourceFile("/virtual/one.tsx")).toBeUndefined();
    expect(first.program.getSourceFile("/virtual/two.tsx")).toBeUndefined();
  });

  test("reuses the default ROOT shared analyzer and skips caching other roots", async () => {
    resetSharedAnalyzerCache();
    const first = await getSharedAnalyzer(ROOT);
    const second = await getSharedAnalyzer(ROOT);
    expect(second).toBe(first);
    const otherA = await getSharedAnalyzer("/tmp/mimic-guardrail-root-a");
    const otherB = await getSharedAnalyzer("/tmp/mimic-guardrail-root-a");
    expect(otherB).not.toBe(otherA);
    resetSharedAnalyzerCache();
    const third = await getSharedAnalyzer(ROOT);
    expect(third).not.toBe(first);
  });
});

describe("GR-004 static contrast and HTML5", () => {
  test("canonical token pairs meet WCAG AA in light and dark", () => {
    expect(checkCanonicalPairs(parsedTokens)).toEqual([]);
  });

  test("strips comments and fails closed on raw or unknown remaps", () => {
    expect(
      checkCssContrast(
        "commented.css",
        `
          /* color: #111111; background: #111111; */
          .ok { color: var(--color-ink); background: var(--color-bg); }
        `,
        parsedTokens,
      ),
    ).toEqual([]);
    expect(
      checkCssContrast(
        "raw-pair.css",
        `.bad { color: var(--color-ink); background: #111111; }`,
        parsedTokens,
      ).some((issue) => issue.message.includes("not a token color pair")),
    ).toBe(true);
    expect(
      checkCssContrast(
        "unknown-remap.css",
        `:root { --color-accent: var(--color-missing); }`,
        parsedTokens,
      ).some((issue) => issue.message.includes("could not be resolved")),
    ).toBe(true);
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
    expect(
      scanTsxHtml5(
        "dl-div-p.tsx",
        `export function Demo() { return <dl><div><p>bad</p></div></dl>; }`,
      ).some((issue) => issue.message.includes("<p>")),
    ).toBe(true);
    expect(
      scanAstroHtml5(
        "comment-dl.astro",
        `<!-- <dl><p>bad</p></dl> --><dl><div><dt>A</dt><dd>B</dd></div></dl>`,
      ),
    ).toEqual([]);
    expect(
      scanAstroHtml5("nested-dl.astro", `<dl><dt>A</dt><dl><dt>B</dt><dd>C</dd></dl></dl>`).some(
        (issue) => issue.message.includes("nested"),
      ),
    ).toBe(true);
  });
});

describe("GR-006 coupling nesting", () => {
  test("allows inner coupling strictly smaller than the outer coupling", () => {
    expect(
      scanTsxCoupling(
        "ok-nesting.tsx",
        `
          export function Demo() {
            return (
              <div data-coupling="cluster">
                <div data-coupling="group">
                  <div data-coupling="pair" />
                </div>
              </div>
            );
          }
        `,
      ),
    ).toEqual([]);
  });

  test("flags pair nested inside pair and group nested inside pair", () => {
    const pairInPair = scanTsxCoupling(
      "pair-pair.tsx",
      `export function Demo() { return <div data-coupling="pair"><div data-coupling="pair" /></div>; }`,
    );
    const groupInPair = scanTsxCoupling(
      "group-pair.tsx",
      `export function Demo() { return <div data-coupling="pair"><div data-coupling="group" /></div>; }`,
    );
    expect(pairInPair.some((issue) => issue.message.includes("nested inside"))).toBe(true);
    expect(groupInPair.some((issue) => issue.message.includes("nested inside"))).toBe(true);
    expect(
      scanTsxCoupling(
        "cluster-group.tsx",
        `export function Demo() { return <div data-coupling="group"><div data-coupling="cluster" /></div>; }`,
      ).some((issue) => issue.message.includes("nested inside")),
    ).toBe(true);
  });

  test("fails closed on unknown or unresolvable coupling values", () => {
    expect(
      scanTsxCoupling(
        "unknown.tsx",
        `export function Demo() { return <div data-coupling="wide" />; }`,
      ).some((issue) => issue.message.includes("not one of")),
    ).toBe(true);
    expect(
      scanTsxCoupling(
        "dynamic.tsx",
        `export function Demo({ level }: { level: string }) { return <div data-coupling={level} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("exempts nested coupling only inside a top-level before panel", () => {
    expect(
      scanTsxCoupling(
        "before-panel.tsx",
        `
          export function Demo() {
            return (
              <div data-demo-panel="before">
                <div data-coupling="pair"><div data-coupling="pair" /></div>
              </div>
            );
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanTsxCoupling(
        "after-panel.tsx",
        `
          export function Demo() {
            return (
              <div data-demo-panel="after">
                <div data-coupling="pair"><div data-coupling="pair" /></div>
              </div>
            );
          }
        `,
      ).some((issue) => issue.message.includes("nested inside")),
    ).toBe(true);
  });

  test("flags nested astro coupling outside a before panel", () => {
    expect(
      scanAstroCoupling(
        "bad.astro",
        `<div data-coupling="pair"><div data-coupling="pair"></div></div>`,
      ).some((issue) => issue.message.includes("nested inside")),
    ).toBe(true);
  });

  test("rejects Astro coupling supplied through a spread", () => {
    expect(
      scanAstroCoupling(
        "spread-unresolved.astro",
        `<div data-coupling="pair"><div {...p}></div></div>`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanAstroCoupling(
        "spread-invalid.astro",
        `---
const p = { "data-coupling": "pair" };
---
<div data-coupling="pair"><div {...p}></div></div>`,
      ).some((issue) => issue.message.includes("nested inside")),
    ).toBe(true);
    expect(
      scanAstroCoupling(
        "spread-valid.astro",
        `---
const p = { "data-coupling": "atom" };
---
<div data-coupling="pair"><div {...p}></div></div>`,
      ),
    ).toEqual([]);
    expect(
      scanAstroCoupling(
        "spread-safe.astro",
        `---
const p = { class: "card" };
---
<div data-coupling="pair"><div {...p}></div></div>`,
      ),
    ).toEqual([]);
  });

  test("rejects coupling supplied through a JSX spread", () => {
    expect(
      scanTsxCoupling(
        "spread-pair.tsx",
        `
          export function Demo() {
            const p = { "data-coupling": "pair" };
            return <div data-coupling="pair"><div {...p} /></div>;
          }
        `,
      ).some((issue) => issue.message.includes("nested inside")),
    ).toBe(true);
    expect(
      scanTsxCoupling(
        "spread-unresolved.tsx",
        `
          export function Demo({ p }: { p: Record<string, string> }) {
            return <div data-coupling="pair"><div {...p} /></div>;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("allows a resolved JSX spread that cannot supply data-coupling", () => {
    expect(
      scanTsxCoupling(
        "spread-safe.tsx",
        `
          export function Demo() {
            const p = { className: "card" };
            return <div data-coupling="pair"><div {...p} data-coupling="atom" /></div>;
          }
        `,
      ),
    ).toEqual([]);
  });
});

describe("GR-007 CSS custom properties", () => {
  test("accepts token names and same-file declarations", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(defined.has("--color-ink")).toBe(true);
    expect(defined.has("--space-8")).toBe(true);
    expect(defined.has("--duration-fast")).toBe(true);
    const themeDefined = await definedPropertiesForFile(
      ROOT,
      "content/themes/15-design-tokens/demos/TokenLayersDemo.tsx",
      defined,
    );
    expect(themeDefined.has("--color-accent")).toBe(true);
    expect(
      scanCssVars(
        "ok.css",
        `.ok { color: var(--color-ink); --local-gap: 8px; gap: var(--local-gap); }`,
        defined,
      ),
    ).toEqual([]);
  });

  test("fails closed on undefined custom properties", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanCssVars("missing.css", `.bad { color: var(--color-missing); }`, defined).some((issue) =>
        issue.message.includes("--color-missing"),
      ),
    ).toBe(true);
    expect(
      scanCssVars("unknown.css", `.bad { color: var(--unknown); }`, defined).some((issue) =>
        issue.message.includes("--unknown"),
      ),
    ).toBe(true);
    expect(
      scanTsxVars(
        "missing.tsx",
        `export function Demo() { return <div style={{ color: "var(--no-such-token)" }} />; }`,
        defined,
      ).some((issue) => issue.message.includes("--no-such-token")),
    ).toBe(true);
  });

  test("bans raw color fallbacks outside a before panel", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanTsxVars(
        "fallback.tsx",
        `export function Demo() { return <div style={{ color: "var(--color-ink, #111)" }} />; }`,
        defined,
      ).some((issue) => issue.message.includes("fallback")),
    ).toBe(true);
    expect(
      scanTsxVars(
        "accent-fallback.tsx",
        `export function Demo() { return <div style={{ color: "var(--color-accent, #123456)" }} />; }`,
        defined,
      ).some((issue) => issue.message.includes("fallback")),
    ).toBe(true);
    expect(
      scanTsxVars(
        "before-fallback.tsx",
        `
          export function Demo() {
            return (
              <div data-demo-panel="before" style={{ color: "var(--color-ink, #111)" }} />
            );
          }
        `,
        defined,
      ),
    ).toEqual([]);
  });

  test("rejects non-var fallbacks including named colors and CSS Color 4", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanTsxVars(
        "oklch-fallback.tsx",
        `export function Demo() { return <div style={{ color: "var(--color-ink, oklch(0.9 0.2 100))" }} />; }`,
        defined,
      ).some((issue) => issue.message.includes("fallback")),
    ).toBe(true);
    expect(
      scanTsxVars(
        "named-fallback.tsx",
        `export function Demo() { return <div style={{ color: "var(--color-ink, white)" }} />; }`,
        defined,
      ).some((issue) => issue.message.includes("fallback")),
    ).toBe(true);
  });

  test("does not treat commented custom-property declarations as defined", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanCssVars(
        "comment-decl.css",
        `/* --ghost: red; */ .bad { color: var(--ghost); }`,
        defined,
      ).some((issue) => issue.message.includes("--ghost")),
    ).toBe(true);
  });

  test("does not let CSS string literals hide later custom-property uses", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanCssVars(
        "string-comment.css",
        `.a { content: "/*"; } .b { color: var(--hidden-missing); } /* end */`,
        defined,
      ).some((issue) => issue.message.includes("--hidden-missing")),
    ).toBe(true);
    expect(
      scanCssVars(
        "escaped-string-comment.css",
        `.a { content: "\\"/*"; } .b { color: var(--hidden-missing); } /* end */`,
        defined,
      ).some((issue) => issue.message.includes("--hidden-missing")),
    ).toBe(true);
  });

  test("fails closed on dynamic var() template references", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanTsxVars(
        "dynamic-var.tsx",
        `
          export function Demo({ name }: { name: string }) {
            return <div style={{ color: \`var(--\${name})\` }} />;
          }
        `,
        defined,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("fails closed on dynamic prefixes inside var() templates", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanTsxVars(
        "dynamic-prefix.tsx",
        `
          export function Demo({ prefix }: { prefix: string }) {
            return <div style={{ color: \`\${prefix}--color-ink)\` }} />;
          }
        `,
        defined,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanTsxVars(
        "dynamic-var-prefix.tsx",
        `
          export function Demo({ prefix }: { prefix: string }) {
            return <div style={{ color: \`var(\${prefix}--color-ink)\` }} />;
          }
        `,
        defined,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("rejects whitespace-padded undefined custom properties", async () => {
    const defined = await loadDefinedProperties(ROOT);
    expect(
      scanCssVars(
        "spaced-missing.css",
        `.bad { color: var( --definitely-missing ); }`,
        defined,
      ).some((issue) => issue.message.includes("--definitely-missing")),
    ).toBe(true);
  });
});

describe("repository guardrails", () => {
  test("GR-004 through GR-007 static checks pass on the current tree", async () => {
    const { issues, timing } = await checkGuardrails();
    expect(issues).toEqual([]);
    expect(timing.totalMs).toBeGreaterThan(0);
  });
});
