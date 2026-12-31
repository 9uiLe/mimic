import AxeBuilder from "@axe-core/playwright";
import { CATEGORY_COUNT, THEME_COUNT } from "../../schema/ids";
import { auditedPages, auditedThemePages } from "../../tools/audited-pages";
import { assertCrapInvariants } from "./crap";
import { expect, test, waitForIslandHydration } from "./fixtures";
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
  await waitForIslandHydration(demo);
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
      await waitForIslandHydration(demo);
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

test("inline strong uses weight 600", async ({ page }) => {
  await page.goto("./themes/09-mobile-touch-thumb-zone/", { waitUntil: "domcontentloaded" });
  const weight = await page
    .locator("main strong")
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
  expect(emphasis).toEqual({ strong: 600, h3: 600, dt: 600, toc: 400 });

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

test("theme pages keep CLS low when hydration scripts are delayed", async ({ page }) => {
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
  await expect(page.locator("#demos")).toBeVisible();
  const before = await page.locator("#demos").boundingBox();
  await page.waitForLoadState("networkidle");
  const after = await page.locator("#demos").boundingBox();
  const cls = await page.evaluate(() => (window as Window & { __cls?: number }).__cls ?? 0);
  expect(cls).toBeLessThanOrEqual(0.1);
  expect(Math.abs((after?.height ?? 0) - (before?.height ?? 0))).toBeLessThanOrEqual(1);
});

test("theme pages use 32px section spacing and a centered reading measure", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const metrics = await page.locator("main").evaluate((el) => {
    const style = getComputedStyle(el);
    const article = document.querySelector(".theme-article");
    const articleStyle = article ? getComputedStyle(article) : null;
    const body = document.querySelector("#why p[data-salience='secondary']");
    return {
      gap: Number.parseFloat(style.rowGap || style.gap),
      width: el.getBoundingClientRect().width,
      articleGap: articleStyle
        ? Number.parseFloat(articleStyle.rowGap || articleStyle.gap)
        : Number.NaN,
      articleWidth: article?.getBoundingClientRect().width ?? Number.NaN,
      bodyMaxWidth: body ? Number.parseFloat(getComputedStyle(body).maxWidth) : Number.NaN,
      bodyWidth: body?.getBoundingClientRect().width ?? Number.NaN,
    };
  });
  expect(metrics.gap).toBeGreaterThanOrEqual(31.5);
  expect(metrics.gap).toBeLessThanOrEqual(32.5);
  expect(metrics.articleGap).toBeGreaterThanOrEqual(31.5);
  expect(metrics.articleGap).toBeLessThanOrEqual(32.5);
  expect(metrics.width).toBeGreaterThan(768);
  expect(metrics.articleWidth).toBeLessThan(metrics.width);
  expect(metrics.bodyMaxWidth).toBeGreaterThanOrEqual(519);
  expect(metrics.bodyMaxWidth).toBeLessThanOrEqual(521);
  expect(metrics.bodyWidth).toBeLessThanOrEqual(521);
  const headingGap = await page.locator("#why").evaluate((section) => {
    const heading = section.querySelector("h3");
    const copy = heading?.nextElementSibling;
    if (!heading || !copy) return Number.NaN;
    return copy.getBoundingClientRect().top - heading.getBoundingClientRect().bottom;
  });
  expect(headingGap).toBeGreaterThanOrEqual(7.5);
  expect(headingGap).toBeLessThanOrEqual(8.5);
  const demoPad = await page
    .locator("[data-demo-section]")
    .first()
    .evaluate((el) => {
      const heading = el.querySelector("h2");
      const intro = el.querySelector(".demo-intro");
      return {
        heading: heading ? Number.parseFloat(getComputedStyle(heading).fontSize) : Number.NaN,
        intro: intro ? Number.parseFloat(getComputedStyle(intro).fontSize) : Number.NaN,
        cards: document.querySelectorAll("article.demo").length,
      };
    });
  expect(demoPad.heading).toBeGreaterThanOrEqual(15.5);
  expect(demoPad.heading).toBeLessThanOrEqual(16.5);
  expect(demoPad.intro).toBeGreaterThanOrEqual(12.4);
  expect(demoPad.intro).toBeLessThanOrEqual(13.6);
  expect(demoPad.cards).toBe(0);
  await page.goto("./", { waitUntil: "domcontentloaded" });
  const hubWidth = await page.locator("main").evaluate((el) => el.getBoundingClientRect().width);
  expect(hubWidth).toBeGreaterThan(768);
});

test("chrome spacing stays tight while tap targets remain 44px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./", { waitUntil: "domcontentloaded" });
  const chrome = await page.evaluate(() => {
    const header = document.querySelector(".site-header");
    const main = document.querySelector("main.wrap");
    const hero = document.querySelector(".hero");
    const category = document.querySelector(".category-toc");
    const categoryLink = document.querySelector(".category-toc a");
    if (!header || !main || !hero || !category || !categoryLink) return null;
    const headerStyle = getComputedStyle(header);
    const mainStyle = getComputedStyle(main);
    const heroStyle = getComputedStyle(hero);
    const categoryStyle = getComputedStyle(category);
    return {
      headerPad: Number.parseFloat(headerStyle.paddingTop),
      headerHeight: header.getBoundingClientRect().height,
      mainPadBottom: Number.parseFloat(mainStyle.paddingBottom),
      heroPad: Number.parseFloat(heroStyle.paddingTop),
      categoryPad: Number.parseFloat(categoryStyle.paddingTop),
      categoryHit: categoryLink.getBoundingClientRect().height,
    };
  });
  expect(chrome).not.toBeNull();
  expect(chrome?.headerPad).toBeGreaterThanOrEqual(7.5);
  expect(chrome?.headerPad).toBeLessThanOrEqual(8.5);
  expect(chrome?.headerHeight).toBeGreaterThanOrEqual(59);
  expect(chrome?.headerHeight).toBeLessThanOrEqual(61);
  expect(chrome?.heroPad).toBeGreaterThanOrEqual(0);
  expect(chrome?.heroPad).toBeLessThanOrEqual(0.5);
  expect(chrome?.mainPadBottom).toBeGreaterThanOrEqual(23.5);
  expect(chrome?.mainPadBottom).toBeLessThanOrEqual(24.5);
  expect(chrome?.categoryPad).toBeGreaterThanOrEqual(0);
  expect(chrome?.categoryPad).toBeLessThanOrEqual(0.5);
  expect(chrome?.categoryHit).toBeGreaterThanOrEqual(44);

  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const themeChrome = await page.evaluate(() => {
    const breadcrumb = document.querySelector(".theme-breadcrumb");
    const pager = document.querySelector(".theme-pager");
    const crumbLink = document.querySelector(".theme-breadcrumb a");
    if (!breadcrumb || !pager || !crumbLink) return null;
    return {
      breadcrumbPad: Number.parseFloat(getComputedStyle(breadcrumb).paddingTop),
      pagerPad: Number.parseFloat(getComputedStyle(pager).paddingTop),
      crumbHit: crumbLink.getBoundingClientRect().height,
    };
  });
  expect(themeChrome?.breadcrumbPad).toBeGreaterThanOrEqual(0);
  expect(themeChrome?.breadcrumbPad).toBeLessThanOrEqual(0.5);
  expect(themeChrome?.pagerPad).toBeGreaterThanOrEqual(0);
  expect(themeChrome?.pagerPad).toBeLessThanOrEqual(0.5);
  expect(themeChrome?.crumbHit).toBeGreaterThanOrEqual(44);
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

test("theme detail terms are plain text and the glossary dictionary remains", async ({ page }) => {
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const term = page.locator("#terms dt").first();
  await expect(term).toBeVisible();
  await expect(term.locator("a")).toHaveCount(0);
  await expect(page.locator('#terms a[href*="/glossary/#"]')).toHaveCount(0);
  const termType = await term.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      size: Number.parseFloat(style.fontSize),
      weight: Number.parseInt(style.fontWeight, 10),
    };
  });
  expect(termType.size).toBeGreaterThan(13.4);
  expect(termType.size).toBeLessThan(14.6);
  expect(termType.weight).toBe(600);

  const glossary = await page.goto("./glossary/", { waitUntil: "domcontentloaded" });
  expect(glossary?.ok()).toBeTruthy();
  await expect(page.locator("h1")).toHaveText("用語集");
  await expect(page.locator("dl dt[id]").first()).toBeVisible();
});

test("theme pages keep a quiet callout and whitespace grouping", async ({ page }) => {
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const callout = page.locator(".callout").first();
  await expect(callout).toBeVisible();
  for (const mode of ["light", "dark"] as const) {
    await page.evaluate((colorMode) => {
      document.documentElement.dataset.colorMode = colorMode;
    }, mode);
    const metrics = await callout.evaluate((el) => {
      const style = getComputedStyle(el);
      const heading = document.querySelector("main h2[data-salience]");
      const card = document.querySelector(".card");
      const row = document.querySelector("#terms dl > div");
      return {
        borderLeft: Number.parseFloat(style.borderLeftWidth),
        radius: style.borderRadius,
        background: style.backgroundColor,
        color: getComputedStyle(el.querySelector("p") ?? el).color,
        h2Border: heading ? getComputedStyle(heading).borderBottomWidth : "missing",
        cardBorder: card ? getComputedStyle(card).borderBottomWidth : "0px",
        rowBorder: row ? getComputedStyle(row).borderBottomWidth : "missing",
      };
    });
    expect(metrics.borderLeft).toBe(0);
    expect(metrics.radius).not.toBe("0px");
    expect(metrics.h2Border).toBe("0px");
    expect(metrics.rowBorder).toBe("0px");
    const contrast = await callout.evaluate((el) => {
      const toRgb = (value: string): [number, number, number] | null => {
        const canvas = document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
        const context = canvas.getContext("2d");
        if (!context) return null;
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        const pixel = context.getImageData(0, 0, 1, 1).data;
        return [pixel[0] ?? 0, pixel[1] ?? 0, pixel[2] ?? 0];
      };
      const channel = (value: number) => {
        const scaled = value / 255;
        return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
      };
      const luminance = (rgb: [number, number, number]) =>
        0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
      const fg = toRgb(getComputedStyle(el.querySelector("p") ?? el).color);
      const bg = toRgb(getComputedStyle(el).backgroundColor);
      if (!fg || !bg) return 0;
      const lighter = Math.max(luminance(fg), luminance(bg));
      const darker = Math.min(luminance(fg), luminance(bg));
      return (lighter + 0.05) / (darker + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);
  }
});

test("theme type hierarchy uses bold h2, compact h3/dt, and 13px demo captions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const desktop = await page.evaluate(() => {
    const metrics = (selector: string) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const style = getComputedStyle(el);
      return {
        size: Number.parseFloat(style.fontSize),
        weight: Number.parseInt(style.fontWeight, 10),
        color: style.color,
      };
    };
    return {
      h1: metrics("main h1[data-salience='focal']"),
      h2: metrics("#terms > h2[data-salience='primary']"),
      brand: metrics(".brand"),
      h3: metrics("#why h3[data-salience='primary']"),
      dt: metrics("#terms dt"),
      body: metrics("#why p[data-salience='secondary']"),
      caption: metrics(".demo-intro, .demo-note"),
      tldr: metrics(".tldr-callout > h2"),
    };
  });
  expect(desktop.h1?.size).toBeGreaterThan(19.4);
  expect(desktop.h1?.size).toBeLessThan(20.6);
  expect(desktop.h1?.weight).toBe(700);
  expect(desktop.h2?.size).toBeGreaterThan(15.4);
  expect(desktop.h2?.size).toBeLessThan(16.6);
  expect(desktop.h2?.weight).toBe(700);
  expect(desktop.brand?.size).toBeGreaterThan(15.4);
  expect(desktop.brand?.size).toBeLessThan(16.6);
  expect(desktop.h3?.size).toBeGreaterThan(13.4);
  expect(desktop.h3?.size).toBeLessThan(14.6);
  expect(desktop.h3?.weight).toBe(600);
  expect(desktop.dt?.size).toBeGreaterThan(13.4);
  expect(desktop.dt?.size).toBeLessThan(14.6);
  expect(desktop.dt?.weight).toBe(600);
  expect(desktop.body?.size).toBeGreaterThan(12.4);
  expect(desktop.body?.size).toBeLessThan(13.6);
  expect(desktop.caption?.size).toBeGreaterThan(12.4);
  expect(desktop.caption?.size).toBeLessThan(13.6);
  expect(desktop.tldr?.size).toBeGreaterThan(12.4);
  expect(desktop.tldr?.size).toBeLessThan(13.6);

  const demo = page.locator("[data-demo-id]").first();
  await expect(demo).toBeVisible();
  const demoType = await demo.evaluate((el) => {
    const body = el.querySelector("p, span, li") ?? el;
    return {
      host: Number.parseFloat(getComputedStyle(el).fontSize),
      body: Number.parseFloat(getComputedStyle(body).fontSize),
    };
  });
  expect(demoType.host).toBeGreaterThan(12.4);
  expect(demoType.host).toBeLessThan(13.6);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await page.evaluate(() => {
    const size = (selector: string) => {
      const el = document.querySelector(selector);
      return el ? Number.parseFloat(getComputedStyle(el).fontSize) : Number.NaN;
    };
    return {
      h1: size("main h1[data-salience='focal']"),
      h2: size("#terms > h2[data-salience='primary']"),
      body: size("#why p[data-salience='secondary']"),
      demo: size("[data-demo-id]"),
    };
  });
  expect(mobile.h1).toBeGreaterThan(17.4);
  expect(mobile.h1).toBeLessThan(18.6);
  expect(mobile.h2).toBeGreaterThan(15.4);
  expect(mobile.h2).toBeLessThan(16.6);
  expect(mobile.body).toBeGreaterThan(12.4);
  expect(mobile.body).toBeLessThan(13.6);
  expect(mobile.demo).toBeGreaterThan(12.4);
  expect(mobile.demo).toBeLessThan(13.6);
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

test("hub lists each catalog theme once under category headings", async ({ page }) => {
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".metric")).toHaveCount(0);
  await expect(page.getByRole("tablist", { name: "フェーズ絞り込み" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "公開中のテーマ" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "全11フェーズのカリキュラム" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "全12フェーズのカリキュラム" })).toHaveCount(0);
  await expect(page.locator(".hub-summary")).toHaveCount(0);
  await expect(page.locator("main .theme-card")).toHaveCount(THEME_COUNT);
  await expect(page.locator("main h2")).toHaveCount(CATEGORY_COUNT);
  await expect(page.locator("#category-visual-brand")).toBeVisible();
  await expect(page.locator("#category-research-strategy-ai")).toBeVisible();
  await expect(page.locator(".category-toc a")).toHaveCount(CATEGORY_COUNT);
  await expect(page.locator(".hub-aux a")).toHaveCount(0);
  await expect(page.locator('a[href*="/platforms/"]')).toHaveCount(0);
  const numberedLabel = /^(?:\d+\.|#\d{1,2}\b|\d{2}\b)/;
  for (const label of await page.locator("main h2, .category-toc a").allTextContents()) {
    expect(label.trim()).not.toMatch(numberedLabel);
  }
  for (const label of await page.locator("main .theme-card h3").allTextContents()) {
    expect(label.trim()).not.toMatch(numberedLabel);
  }
  await expect(page.locator("#category-visual-brand .theme-card h3").first()).toHaveText(
    "視覚的階層",
  );
  await assertHeaderAndTabHitAreas(page);
  await assertHubLinkTapTargets(page);
  await assertNoHitEncroachment(page);

  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle("視覚的階層");
  await expect(page.locator("h1")).toHaveText("視覚的階層（Visual Hierarchy）");
  await expect(page.locator(".theme-breadcrumb")).toContainText("視覚・ブランド");
  await expect(page.locator(".theme-breadcrumb")).toContainText("視覚的階層");
  await expect(page.locator(".theme-breadcrumb")).not.toContainText("01.");
  await expect(page.locator(".theme-pager")).toContainText("近接・整列・反復・対比");
  await expect(page.locator(".theme-pager")).not.toContainText("02.");
});

test("agent outputs are served under /mimic/agent", async ({ request }) => {
  const rules = await request.get("/mimic/agent/rules.json");
  expect(rules.ok()).toBeTruthy();
  const llms = await request.get("/mimic/agent/llms.txt");
  expect(llms.ok()).toBeTruthy();
});
