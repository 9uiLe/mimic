import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import tokens from "../content/tokens/tokens.json";
import { contrastRatio, parseTokens, WCAG_AA_NORMAL } from "../schema/tokens";
import { generateTokens } from "../tools/generate-tokens";
import { ROOT } from "../tools/paths";
import { COMPACT_TYPE_SIZE_PX, MOBILE_BODY1_SIZE_PX } from "../tools/typography";

describe("theme detail glossary terms", () => {
  test("theme pages render plain dt text and keep the glossary dictionary", async () => {
    const themePage = await readFile(join(ROOT, "site/src/pages/themes/[slug].astro"), "utf8");
    const glossaryPage = await readFile(join(ROOT, "site/src/pages/glossary/index.astro"), "utf8");
    const termEntry = await readFile(
      join(ROOT, "site/src/components/content/TermEntry.astro"),
      "utf8",
    );
    expect(themePage).toContain("<Content.TermEntry");
    expect(termEntry).toContain(
      '<dt id={id} data-slot="term" data-salience="primary">{ja}（{en}）</dt>',
    );
    expect(themePage).not.toContain("/glossary/#");
    expect(themePage).not.toMatch(/<dt[\s\S]*?<a href=\{withBase\(`\/glossary\/#/);
    expect(glossaryPage).toContain("id={term.id}");
    expect(glossaryPage).toContain("<Content.TermEntry");
    expect(glossaryPage).toContain("用語集");
  });
});

describe("quiet surfaces and proximity grouping", () => {
  test("removes decorative dividers and the callout accent bar", async () => {
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).not.toMatch(/main h2\[data-salience\] \{[^}]*border-bottom:/s);
    expect(css).not.toMatch(/\.card \{[^}]*border-bottom:/s);
    expect(css).not.toMatch(/dl > div \{[^}]*border-bottom:/s);
    expect(css).toMatch(/\.preview-frame,[\s\S]*border: 1px solid var\(--color-line\);/);
    expect(css).not.toMatch(/article\.demo \{/);
    expect(css).toMatch(/\.site-header \{[^}]*padding-block: var\(--space-8\);/s);
    expect(css).toMatch(/main\.wrap \{[^}]*padding-block-end: var\(--space-24\);/s);
    expect(css).not.toMatch(/\.theme-pager \{[^}]*padding-block: var\(--space-4\);/s);
    expect(css).toMatch(/\[data-demo-id\] \{[^}]*border: 0;[^}]*border-radius: 0;/s);
    expect(css).toMatch(/\[data-demo-id\]:not\(\[data-inset\]\) \{[^}]*padding: 0;/s);
    expect(css).toMatch(
      /\[data-demo-id\]:not\(\[data-coupling\]\) \{[^}]*gap: var\(--space-24\);/s,
    );
    expect(css).toMatch(/\.theme-card \{[^}]*border: 1px solid var\(--color-line\);/s);
    expect(css).toMatch(/th,\s*td \{[^}]*border-bottom: 1px solid var\(--color-line\);/s);
    expect(css).toMatch(
      /\.callout \{[^}]*background: var\(--color-bg-subtle\);[^}]*border: 0;[^}]*border-radius: var\(--radius-md\);/s,
    );
    expect(css).not.toMatch(/\.callout \{[^}]*border-left:\s*4px/s);
    expect(css).not.toContain("border-left: 4px solid var(--color-accent)");
  });

  test("keeps WCAG AA contrast for callout ink on subtle surfaces", () => {
    const parsed = parseTokens(tokens);
    for (const mode of ["light", "dark"] as const) {
      const colors = parsed.color[mode];
      expect(
        contrastRatio(colors.ink.$value, colors["bg-subtle"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
      expect(
        contrastRatio(colors["ink-secondary"].$value, colors["bg-subtle"].$value) ?? 0,
      ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
    }
  });
});

describe("sharpened type hierarchy tokens", () => {
  test("emits compact 14px type and mobile body-1 without loosening the 4-role tokens", async () => {
    const css = await generateTokens();
    const globalCss = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(COMPACT_TYPE_SIZE_PX).toBe(14);
    expect(MOBILE_BODY1_SIZE_PX).toBe(13);
    expect(css).toContain("--type-h1-size: 20px;");
    expect(css).toContain("--type-h2-size: 16px;");
    expect(css).toContain("--type-h2-weight: 600;");
    expect(css).toContain("--type-body-1-size: 13px;");
    expect(css).toContain("--type-h1-size: 18px;");
    expect(css).toContain("--type-compact-size: 14px;");
    expect(css).toContain("--type-body-2-size: 13px;");
    expect(css).not.toContain("--type-demo-");
    expect(css).not.toContain("--type-h1-size: 22px;");
    expect(css).not.toContain("--type-h2-size: 17px;");
    expect(css).not.toContain("--type-h1-size: 21px;");
    expect(globalCss).toContain("font-weight: var(--type-h1-weight);");
    expect(globalCss).toContain("font-size: var(--type-compact-size);");
    expect(globalCss).toMatch(
      /h3\[data-salience="primary"\],\s*dt\[data-salience="primary"\][\s\S]*font-size: var\(--type-compact-size\);/,
    );
  });
});

describe("root pull-to-refresh", () => {
  test("html and body disable vertical overscroll without locking overflow or horizontal rows", async () => {
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).toMatch(/html,\s*body\s*\{[^}]*overscroll-behavior-y:\s*none;/s);
    expect(css).not.toMatch(/html,\s*body\s*\{[^}]*overflow(?:-y)?:\s*hidden/s);
    expect(css).not.toMatch(/html,\s*body\s*\{[^}]*overscroll-behavior(?:-x)?:\s*none/s);
    expect(css).toMatch(/\.category-toc\[data-layout="row"\],[\s\S]*overflow-x:\s*auto;/);
    expect(css).toMatch(/\.table-scroll\s*\{[^}]*overflow-x:\s*auto;/s);
  });
});
