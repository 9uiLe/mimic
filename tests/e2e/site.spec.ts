import AxeBuilder from "@axe-core/playwright";
import { auditedPages, auditedThemePages } from "../../tools/audited-pages";
import { assertCrapInvariants } from "./crap";
import { expect, test } from "./fixtures";
import {
  assertHeaderAndTabHitAreas,
  assertHubLinkTapTargets,
  assertMinHitArea,
  assertNoHitEncroachment,
} from "./hit-area";
import { assertSpacingScale } from "./spacing";
import {
  assertDemoTypographyBehavior,
  assertTypographyRoles,
  collectTypographyIssues,
} from "./typography";

const pages = await auditedPages();
const themePages = await auditedThemePages();

for (const viewport of [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test.describe(viewport.name, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const path of pages) {
      test(`renders ${path}`, async ({ page }) => {
        const response = await page.goto(path, { waitUntil: "domcontentloaded" });
        expect(response?.ok()).toBeTruthy();
        await expect(page.locator("h1")).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
        const results = await new AxeBuilder({ page })
          .setLegacyMode()
          .options({ resultTypes: ["violations"] })
          .analyze();
        const serious = results.violations.filter(
          (item) => item.impact === "serious" || item.impact === "critical",
        );
        expect(serious).toEqual([]);
        await assertSpacingScale(page);
        await assertTypographyRoles(page, viewport.name as "desktop" | "mobile");
        await assertCrapInvariants(page, viewport.name as "desktop" | "mobile");
        await assertNoHitEncroachment(page);
      });
    }
  });
}

test("theme demos toggle before and after", async ({ page }) => {
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const demo = page.locator('[data-demo-id="plan-card"]');
  await expect(demo).toHaveAttribute("data-demo-state", "after");
  await demo.getByRole("tab", { name: "Before（全部同じ強さ）" }).click();
  await expect(demo).toHaveAttribute("data-demo-state", "before");
  await assertSpacingScale(page);
  await assertTypographyRoles(page, "desktop");
});

for (const path of themePages) {
  test(`theme ${path} keeps spacing on scale in before and after`, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const demos = page.locator("[data-demo-id]");
    const count = await demos.count();
    for (let index = 0; index < count; index += 1) {
      const demo = demos.nth(index);
      const before = demo.getByRole("tab", { name: /Before/ }).first();
      if (await before.count()) {
        await before.click();
        await expect(demo).toHaveAttribute("data-demo-state", "before");
        await assertSpacingScale(page);
        await assertTypographyRoles(page, "desktop");
        await assertNoHitEncroachment(page);
      }
      const after = demo.getByRole("tab", { name: /After/ }).first();
      if (await after.count()) {
        await after.click();
        await expect(demo).toHaveAttribute("data-demo-state", "after");
        await assertSpacingScale(page);
        await assertTypographyRoles(page, "desktop");
        await assertNoHitEncroachment(page);
      }
    }
  });
}

test("platform lane matrix shows all four lanes", async ({ page }) => {
  await page.goto("./themes/09-mobile-touch-thumb-zone/", { waitUntil: "domcontentloaded" });
  const lanes = page.locator("#lanes [data-archetype='PlatformLaneSpec']");
  await expect(lanes).toHaveCount(4);
  await expect(page.locator("#lanes [data-platform-tabs='ready']")).toBeVisible();
  await expect(page.locator("#lanes").getByRole("tab", { name: "Web PC" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator("#lanes").getByText("対象外。").first()).toBeVisible();
  await page.locator("#lanes").getByRole("tab", { name: "iOS" }).click();
  await expect(page.locator("#lanes").getByText("44×44 pt のヒット領域を守る。")).toBeVisible();
});

test("platform tabs switch with click and keyboard", async ({ page }) => {
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const tablist = page.locator("#lanes [role='tablist']");
  await expect(tablist).toBeVisible();
  const webPc = tablist.getByRole("tab", { name: "Web PC" });
  const webMobile = tablist.getByRole("tab", { name: "Web モバイル" });
  const ios = tablist.getByRole("tab", { name: "iOS" });
  const android = tablist.getByRole("tab", { name: "Android" });
  await expect(webPc).toHaveAttribute("aria-selected", "true");
  await expect(webPc).toHaveAttribute("aria-controls", /.+/);
  await webMobile.click();
  await expect(webMobile).toHaveAttribute("aria-selected", "true");
  await expect(webPc).toHaveAttribute("aria-selected", "false");
  await expect(page.locator("#lanes").getByRole("tabpanel")).toHaveCount(1);
  await expect(page.locator("#lanes").getByRole("heading", { name: "Web モバイル" })).toBeVisible();
  await expect(page.locator("#lanes").getByRole("heading", { name: "Web PC" })).toBeHidden();
  await webMobile.focus();
  await page.keyboard.press("ArrowRight");
  await expect(ios).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(android).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(webPc).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(android).toHaveAttribute("aria-selected", "true");
  await assertMinHitArea(webPc);
});

test("inline strong uses weight 600", async ({ page }) => {
  await page.goto("./themes/09-mobile-touch-thumb-zone/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#lanes [data-platform-tabs='ready']")).toBeVisible();
  const weight = await page
    .locator("#lanes strong")
    .first()
    .evaluate((el) => {
      return Number.parseInt(getComputedStyle(el).fontWeight, 10);
    });
  expect(weight).toBe(600);
});

test("typography gate keeps strict role tuples and scoped emphasis", async ({ page }) => {
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  await assertTypographyRoles(page, "desktop");

  const emphasis = await page.evaluate(() => {
    const weightOf = (selector: string) => {
      const el = document.querySelector(selector);
      return el ? Number.parseInt(getComputedStyle(el).fontWeight, 10) : Number.NaN;
    };
    return {
      strong: weightOf("main strong"),
      h3: weightOf("main h3"),
      dt: weightOf("dt"),
      toc: weightOf(".toc a"),
    };
  });
  expect(emphasis).toEqual({ strong: 600, h3: 600, dt: 600, toc: 600 });

  const broken = [
    "h1, h1[data-salience] { font-weight: 400 !important; }",
    "h2, h2[data-salience] { font-weight: 400 !important; }",
    "p, p[data-salience] { font-weight: 700 !important; }",
  ];
  for (const css of broken) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.addStyleTag({ content: css });
    const issues = await collectTypographyIssues(page, "desktop");
    expect(issues.length).toBeGreaterThan(0);
  }
});

test("platform tabs keep CLS low when hydration scripts are delayed", async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as Window & { __cls?: number };
    state.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
        if (!shift.hadRecentInput) state.__cls = (state.__cls ?? 0) + (shift.value ?? 0);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") {
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
    await route.continue();
  });

  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#lanes [role='tablist']")).toBeVisible();
  await expect(page.locator("#lanes").getByRole("tabpanel")).toHaveCount(1);
  const before = await page.locator("#lanes").boundingBox();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#lanes [data-platform-tabs='ready']")).toBeVisible();
  const after = await page.locator("#lanes").boundingBox();
  const cls = await page.evaluate(() => (window as Window & { __cls?: number }).__cls ?? 0);
  expect(cls).toBeLessThanOrEqual(0.1);
  expect(Math.abs((after?.height ?? 0) - (before?.height ?? 0))).toBeLessThanOrEqual(1);
});

test("platform tab SSR markup includes the tablist and hides later panels", async ({ request }) => {
  const response = await request.get("./themes/01-visual-hierarchy/");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toContain('role="tablist"');
  expect(html).toContain('role="tabpanel"');
  expect(html).toContain("hidden");
});

test("theme pages use 48px section spacing and a centered reading measure", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const metrics = await page.locator("main").evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      gap: Number.parseFloat(style.rowGap || style.gap),
      width: el.getBoundingClientRect().width,
    };
  });
  expect(metrics.gap).toBeGreaterThanOrEqual(47.5);
  expect(metrics.gap).toBeLessThanOrEqual(48.5);
  expect(metrics.width).toBeLessThanOrEqual(768);
  await page.goto("./", { waitUntil: "domcontentloaded" });
  const hubWidth = await page.locator("main").evaluate((el) => el.getBoundingClientRect().width);
  expect(hubWidth).toBeGreaterThan(768);
});

test("mobile header collapses nav and keeps the dark-mode toggle visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const toggle = page.locator("[data-theme-toggle]");
  const menu = page.locator(".nav-toggle");
  await expect(toggle).toBeVisible();
  await expect(menu).toBeVisible();
  await expect(page.locator(".brand")).toHaveText("mimic");
  await assertMinHitArea(toggle);
  await assertMinHitArea(menu);
  await expect(page.locator(".nav a")).toHaveCount(3);
  await expect(page.locator(".nav a", { hasText: "学習ハブ" })).toHaveCount(1);
  await expect(page.locator(".nav a", { hasText: "用語集" })).toHaveCount(1);
  await expect(page.locator(".nav a", { hasText: "ガードレール" })).toHaveCount(1);
  await expect(page.locator(".nav a", { hasText: "Web PC" })).toHaveCount(0);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".nav a").first()).toBeHidden();
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#primary-nav a").first()).toBeFocused();
  await expect(page.locator("#primary-nav a").first()).toHaveText("学習ハブ");
  await page.keyboard.press("Tab");
  await expect(page.locator("#primary-nav a", { hasText: "用語集" })).toBeFocused();
  const nav = page.locator("#primary-nav");
  await expect(nav).toBeVisible();
  const layout = await nav.evaluate((el) => {
    const style = getComputedStyle(el);
    const links = Array.from(el.querySelectorAll("a")).map((link) => {
      const rect = link.getBoundingClientRect();
      return { top: rect.top, height: rect.height, width: rect.width };
    });
    return {
      direction: style.flexDirection,
      background: style.backgroundColor,
      links,
    };
  });
  expect(layout.direction).toBe("column");
  expect(layout.links).toHaveLength(3);
  for (const [index, link] of layout.links.entries()) {
    expect(link.height).toBeGreaterThanOrEqual(44);
    if (index > 0) {
      expect(link.top).toBeGreaterThan(layout.links[index - 1]?.top ?? 0);
    }
  }
  const first = layout.links[0];
  const second = layout.links[1];
  expect(Math.abs((first?.width ?? 0) - (second?.width ?? 0))).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".nav a").first()).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await expect(page.locator("#primary-nav a").first()).toBeFocused();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
});

test("educational demos keep independent type controls", async ({ page }) => {
  await assertDemoTypographyBehavior(page);
});

test("theme toggle persists light and dark preference", async ({ page }) => {
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.removeItem("mimic-color-mode"));
  await page.reload({ waitUntil: "domcontentloaded" });
  const toggle = page.locator("[data-theme-toggle]");
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-label", "ダークモードに切り替え");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveAttribute("aria-label", "ライトモードに切り替え");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  await page.locator("[data-theme-toggle]").click();
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "light");
  await expect(page.locator("[data-theme-toggle]")).toHaveAttribute("aria-pressed", "false");
});

test("hub lists each of the 52 themes once under phase headings", async ({ page }) => {
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".metric")).toHaveCount(0);
  await expect(page.getByRole("tablist", { name: "フェーズ絞り込み" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "公開中のテーマ" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "全11フェーズのカリキュラム" })).toHaveCount(0);
  await expect(page.locator(".hub-summary")).toHaveCount(1);
  await expect(page.locator("main .theme-card")).toHaveCount(52);
  await expect(page.locator("main h2")).toHaveCount(11);
  await expect(page.locator("#phase-1")).toBeVisible();
  await expect(page.locator("#phase-11")).toBeVisible();
  await expect(page.locator(".phase-toc a")).toHaveCount(11);
  await expect(page.locator(".hub-aux a")).toHaveCount(4);
  await assertHeaderAndTabHitAreas(page);
  await assertHubLinkTapTargets(page);
  await assertNoHitEncroachment(page);
});

test("agent outputs are served under /mimic/agent", async ({ request }) => {
  const rules = await request.get("/mimic/agent/rules.json");
  expect(rules.ok()).toBeTruthy();
  const llms = await request.get("/mimic/agent/llms.txt");
  expect(llms.ok()).toBeTruthy();
  const ios = await request.get("/mimic/agent/ios.md");
  expect(ios.ok()).toBeTruthy();
});
