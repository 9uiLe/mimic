import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ROOT } from "../tools/paths";

describe("hub information architecture source", () => {
  test("index renders one phase-grouped catalog without filters or metric cards", async () => {
    const index = await readFile(join(ROOT, "site/src/pages/index.astro"), "utf8");
    expect(index).toContain("phase-");
    expect(index).toContain("hub-summary");
    expect(index).toContain("curriculum.phases.map");
    expect(index).not.toContain("HubFilter");
    expect(index).not.toContain("公開中のテーマ");
    expect(index).not.toContain("全11フェーズのカリキュラム");
    expect(index).not.toContain('class="metric"');
    expect(index).not.toContain("フェーズ絞り込み");
    expect(index).not.toContain("client:load");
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
});
