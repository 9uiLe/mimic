import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ROOT } from "../tools/paths";

describe("hub information architecture source", () => {
  test("index renders one category-grouped catalog without filters or metric cards", async () => {
    const index = await readFile(join(ROOT, "site/src/pages/index.astro"), "utf8");
    expect(index).toContain("category-");
    expect(index).toContain("hub-summary");
    expect(index).toContain("curriculum.categories.map");
    expect(index).toContain("themesInDeclaredOrder");
    expect(index).not.toContain("HubFilter");
    expect(index).not.toContain("公開中のテーマ");
    expect(index).not.toContain("全11フェーズのカリキュラム");
    expect(index).not.toContain("全12フェーズのカリキュラム");
    expect(index).not.toContain('class="metric"');
    expect(index).not.toContain("フェーズ絞り込み");
    expect(index).not.toContain("client:load");
    expect(index).toContain("{category.title}");
    expect(index).toContain("{theme.title.ja}");
    expect(index).not.toContain("{theme.id}.");
  });

  test("user-visible chrome shows category and theme names without sequential numbers", async () => {
    const themePage = await readFile(join(ROOT, "site/src/pages/themes/[slug].astro"), "utf8");
    const platformPage = await readFile(join(ROOT, "site/src/pages/platforms/[id].astro"), "utf8");
    const guardrailsPage = await readFile(
      join(ROOT, "site/src/pages/guardrails/index.astro"),
      "utf8",
    );
    expect(themePage).toContain("<BaseLayout title={theme.title.ja}");
    expect(themePage).toMatch(/\$\{theme\.title\.ja\}（\$\{theme\.title\.en\}）/);
    expect(themePage).toContain("{theme.title.ja}</span>");
    expect(themePage).toMatch(/前: \$\{previousTheme\.title\.ja\}/);
    expect(themePage).toMatch(/次: \$\{nextTheme\.title\.ja\}/);
    expect(themePage).not.toContain("{theme.id}.");
    expect(themePage).not.toContain("{item.id}.");
    expect(themePage).not.toContain("{previousTheme.id}.");
    expect(themePage).not.toContain("{nextTheme.id}.");
    expect(platformPage).toContain("{theme.title.ja}");
    expect(platformPage).not.toContain("{theme.id}.");
    expect(guardrailsPage).toContain("themeTitleById[rule.themeId]");
    expect(guardrailsPage).not.toContain("テーマ {rule.themeId}");
  });

  test("header keeps core destinations and drops platform links", async () => {
    const layout = await readFile(join(ROOT, "site/src/layouts/BaseLayout.astro"), "utf8");
    expect(layout).toContain("学習ハブ");
    expect(layout).toContain("用語集");
    expect(layout).toContain("ガードレール");
    expect(layout).not.toContain("/platforms/web-desktop/");
    expect(layout).not.toContain("/platforms/web-mobile/");
    expect(layout).not.toContain("/platforms/ios/");
    expect(layout).not.toContain("/platforms/android/");
    expect(layout).toContain("theme-icon-moon");
    expect(layout).toContain("aria-label");
  });

  test("hub links and header controls keep layout hit targets without ::after expansion", async () => {
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).toContain(".category-toc a");
    expect(css).toContain("min-height: 44px");
    expect(css).toContain("min-width: 44px");
    expect(css).not.toMatch(/\.cta-secondary::after/);
    expect(css).not.toMatch(/\.theme-toggle::after/);
    expect(css).not.toMatch(/\.nav-toggle::after/);
    expect(css).not.toMatch(/\.segmented button::after/);
    expect(css).not.toMatch(/\.platform-tablist button::after/);
  });
});
