import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ROOT } from "../tools/paths";

describe("demo chrome aligned to Canvas", () => {
  test("segmented controls are text-only underline tabs", async () => {
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).toMatch(/\.segmented button\s*\{[^}]*background:\s*transparent;/s);
    expect(css).toMatch(/\.segmented button\s*\{[^}]*border:\s*0;/s);
    expect(css).toMatch(
      /\.segmented button\s*\{[^}]*color:\s*color-mix\(in oklch, var\(--color-ink\) 60%, transparent\);/s,
    );
    expect(css).toMatch(
      /\.segmented button\[aria-selected="true"\][\s\S]*text-decoration:\s*underline;/,
    );
    expect(css).toMatch(/text-decoration-thickness:\s*1\.5px;/);
    expect(css).not.toMatch(
      /\.segmented button\[aria-selected="true"\]\s*\{[^}]*background:\s*var\(--color-accent\)/s,
    );
  });

  test("toggles render as 32x18 switches", async () => {
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).toMatch(/\.toggle input\[type="checkbox"\]::before\s*\{[^}]*width:\s*32px;/s);
    expect(css).toMatch(/\.toggle input\[type="checkbox"\]::before\s*\{[^}]*height:\s*18px;/s);
    expect(css).toMatch(/\.toggle input\[type="checkbox"\]::after\s*\{[^}]*width:\s*14px;/s);
    expect(css).toMatch(/\.toggle\s*\{[^}]*border:\s*0;/s);
  });

  test("primary CTA is ink, full width, 8px radius", async () => {
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).toMatch(/\.cta-primary\s*\{[^}]*background:\s*var\(--color-ink\);/s);
    expect(css).toMatch(/\.cta-primary\s*\{[^}]*width:\s*100%;/s);
    expect(css).toMatch(/\.cta-primary\s*\{[^}]*border-radius:\s*var\(--radius-cta\);/s);
    expect(css).not.toMatch(/\.cta-primary\s*\{[^}]*background:\s*var\(--color-accent\);/s);
  });

  test("demo sections have no outer article.demo card", async () => {
    const page = await readFile(join(ROOT, "site/src/pages/themes/[slug].astro"), "utf8");
    const section = await readFile(
      join(ROOT, "site/src/components/content/DemoSection.astro"),
      "utf8",
    );
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(page).toContain("Content.DemoSection");
    expect(page).not.toContain("article.demo");
    expect(section).toContain("data-demo-section");
    expect(section).not.toContain("article");
    expect(css).not.toMatch(/article\.demo\s*\{/);
    expect(css).toMatch(
      /html \[data-demo-id\] \[data-preview-frame\][\s\S]*padding:\s*var\(--demo-preview-inset\);/,
    );
    expect(css).toMatch(/html \[data-demo-id\] \.preview-frame/);
    expect(css).toMatch(/\.demo-note[\s\S]*font-size:\s*var\(--type-body-2-size\);/);
    expect(css).toMatch(/\.demo-section h2[\s\S]*font-size:\s*var\(--type-h2-size\);/);
    expect(css).toMatch(/\.demo-intro[\s\S]*font-size:\s*var\(--type-body-1-size\);/);
    expect(css).toMatch(/\.cta-primary[\s\S]*font-size:\s*var\(--type-body-1-size\);/);
    expect(css).toMatch(/\.cta-primary[\s\S]*font-weight:\s*var\(--type-h2-weight\);/);
    expect(css).not.toContain("--type-demo-");
    expect(css).toMatch(/border-radius:\s*var\(--radius-lg\);/);
  });
});
