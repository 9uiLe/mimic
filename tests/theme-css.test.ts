import { describe, expect, test } from "bun:test";
import { checkScopedThemeCss } from "../tools/theme-css";

const slug = "02-crap-principles";
const scope = `[data-theme="${slug}"]`;

describe("theme CSS scope parser", () => {
  test("rejects :not([data-theme]) selectors that only mention the scope", () => {
    const issues = checkScopedThemeCss(slug, `:not(${scope}) .card { color: red; }`);
    expect(issues.some((issue) => issue.code === "css.unscoped")).toBe(true);
  });

  test("requires @keyframes names to start with the theme slug", () => {
    expect(
      checkScopedThemeCss(slug, `@keyframes fade { from { opacity: 0; } to { opacity: 1; } }`).some(
        (issue) => issue.message.includes("@keyframes fade"),
      ),
    ).toBe(true);
    expect(
      checkScopedThemeCss(
        slug,
        `@keyframes ${slug}-fade { from { opacity: 0; } to { opacity: 1; } }
        ${scope} .ok { animation: ${slug}-fade var(--duration-fast) ease; }`,
      ),
    ).toEqual([]);
  });

  test("rejects CSS escape obfuscation and external or data URLs", () => {
    expect(
      checkScopedThemeCss(slug, `@\\69 mport "https://example.com/x.css";`).length,
    ).toBeGreaterThan(0);
    expect(
      checkScopedThemeCss(slug, `${scope} { background: url(https://example.com/x.png); }`).some(
        (issue) => issue.code === "css.unsafe",
      ),
    ).toBe(true);
    expect(
      checkScopedThemeCss(slug, `${scope} { background: url(//cdn.example/x.png); }`).some(
        (issue) => issue.code === "css.unsafe",
      ),
    ).toBe(true);
    expect(
      checkScopedThemeCss(slug, `${scope} { background: url(data:image/png;base64,aaa); }`).some(
        (issue) => issue.code === "css.unsafe",
      ),
    ).toBe(true);
  });

  test("replaces out-of-range CSS escapes instead of throwing", () => {
    expect(() => checkScopedThemeCss(slug, `${scope} { content: "\\ffffff"; }`)).not.toThrow();
    expect(checkScopedThemeCss(slug, `${scope} { content: "\\ffffff"; }`)).toEqual([]);
  });

  test("rejects sibling combinators that would style nodes after the theme root", () => {
    expect(
      checkScopedThemeCss(slug, `${scope} + .card { color: red; }`).some(
        (issue) => issue.code === "css.unscoped",
      ),
    ).toBe(true);
    expect(
      checkScopedThemeCss(slug, `${scope} ~ .card { color: red; }`).some(
        (issue) => issue.code === "css.unscoped",
      ),
    ).toBe(true);
    expect(checkScopedThemeCss(slug, `${scope} > .card { color: inherit; }`)).toEqual([]);
    expect(checkScopedThemeCss(slug, `${scope} .card { color: inherit; }`)).toEqual([]);
    expect(
      checkScopedThemeCss(slug, `${scope}.foo + .card { color: red; }`).some(
        (issue) => issue.code === "css.unscoped",
      ),
    ).toBe(true);
    expect(
      checkScopedThemeCss(slug, `${scope}:hover ~ footer { color: red; }`).some(
        (issue) => issue.code === "css.unscoped",
      ),
    ).toBe(true);
    expect(checkScopedThemeCss(slug, `${scope}.foo .card { color: inherit; }`)).toEqual([]);
    expect(checkScopedThemeCss(slug, `${scope}:hover .card { color: inherit; }`)).toEqual([]);
  });

  test("keeps quoted braces and nested at-rules inside the scoped selector walk", () => {
    expect(
      checkScopedThemeCss(
        slug,
        `${scope} .ok { content: "}"; }
        @media (min-width: 40em) { ${scope} .nested { color: inherit; } }
        @supports (display: grid) { ${scope} .grid { display: grid; } }
        @layer theme { ${scope} .layer { color: inherit; } }`,
      ),
    ).toEqual([]);
    expect(
      checkScopedThemeCss(slug, `@media (min-width: 40em) { .card { color: red; } }`).some(
        (issue) => issue.code === "css.unscoped",
      ),
    ).toBe(true);
  });
});
