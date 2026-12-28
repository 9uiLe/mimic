import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { cpus } from "node:os";
import AxeBuilder from "@axe-core/playwright";
import { type Browser, chromium, expect, type Page } from "@playwright/test";
import { CATEGORY_COUNT, THEME_COUNT } from "../schema/ids";
import { assertComponentContracts } from "../tests/e2e/components";
import { assertCrapContrast, assertCrapInvariants, collectCrapIssues } from "../tests/e2e/crap";
import { collectOverflowAndDemoFrame } from "../tests/e2e/demo-frame";
import { waitForIslandHydration } from "../tests/e2e/fixtures";
import {
  assertHeaderAndTabHitAreas,
  assertHubLinkTapTargets,
  assertMinHitArea,
  assertNoHitEncroachment,
} from "../tests/e2e/hit-area";
import { assertSpacingScale, collectSpacingIssues } from "../tests/e2e/spacing";
import {
  assertDemoTypographyBehavior,
  assertTypographyRoles,
  collectTypographyIssues,
} from "../tests/e2e/typography";
import { auditedPages, auditedThemePages } from "./audited-pages";
import {
  NESTED_DEMO_PANEL_SELECTOR,
  OPEN_DIALOG_SELECTOR,
  type PageLoadGuardState,
  pageLoadGuardError,
} from "./demo-guardrails";
import { installMountGuard, MOUNT_GUARD_CONFIG, type MountGuardState } from "./mount-guard";

const PREVIEW_PORT = Number(process.env.PREVIEW_PORT ?? 4321);
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}/mimic/`;
const pages = await auditedPages();
const viewports = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 },
] as const;
const themePages = new Set(await auditedThemePages());

function resolveChromiumPath(): string | undefined {
  const fromEnv = process.env.CHROMIUM_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (fromEnv) return fromEnv;
  for (const candidate of [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/local/bin/google-chrome",
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

async function waitForServer(): Promise<void> {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(BASE_URL);
      if (response.ok) return;
    } catch {
      // The preview server is still starting.
    }
    await Bun.sleep(50);
  }
  throw new Error(`Timed out waiting for ${BASE_URL}`);
}

async function applyColorMode(page: Page, mode: "light" | "dark"): Promise<void> {
  await page.emulateMedia({ colorScheme: mode });
  await page.evaluate((colorMode) => {
    localStorage.removeItem("mimic-color-mode");
    document.documentElement.dataset.colorMode = colorMode;
  }, mode);
}

async function seriousViolations(page: Page, rules?: string[]) {
  let builder = new AxeBuilder({ page }).setLegacyMode().options({ resultTypes: ["violations"] });
  if (rules) builder = builder.withRules(rules);
  const results = await builder.analyze();
  return results.violations.filter(
    (item) => item.impact === "serious" || item.impact === "critical",
  );
}

const guardedPages = new WeakSet<Page>();

async function ensurePageLoadHooks(page: Page): Promise<void> {
  if (guardedPages.has(page)) return;
  guardedPages.add(page);
  await page.addInitScript(installMountGuard, MOUNT_GUARD_CONFIG);
}

async function waitForDemoHydration(page: Page): Promise<void> {
  await page.waitForLoadState("load");
  try {
    await page.waitForFunction(
      () => {
        // client:visible islands stay SSR until they near the viewport.
        // astro-island uses display:contents, so observe hydrated children.
        const margin = 200;
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        return Array.from(document.querySelectorAll("astro-island[ssr]")).every((island) => {
          const targets = island.children.length > 0 ? Array.from(island.children) : [island];
          return targets.every((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) return true;
            const nearViewport =
              rect.bottom >= -margin &&
              rect.top <= viewportHeight + margin &&
              rect.right >= -margin &&
              rect.left <= viewportWidth + margin;
            return !nearViewport;
          });
        });
      },
      undefined,
      { timeout: 1500 },
    );
  } catch {
    throw new Error("GR-008 hydration wait timed out before demo islands settled");
  }
  await waitForMountQuiescence(page);
}

async function readMountGuardState(page: Page): Promise<MountGuardState> {
  return page.evaluate(() => {
    const recorded = (window as Window & { __mimicGr008?: MountGuardState }).__mimicGr008;
    return recorded ?? { user: false, focus: 0, scroll: 0, pending: 0, sawTimer: false };
  });
}

async function waitForMountQuiescence(page: Page): Promise<void> {
  const initial = await readMountGuardState(page);
  if (!initial.sawTimer || initial.pending === 0) return;

  const deadline = Date.now() + MOUNT_GUARD_CONFIG.maxDelayMs;
  let lastFocus = initial.focus;
  let lastScroll = initial.scroll;
  let quietSince = Date.now();
  while (Date.now() < deadline) {
    const snap = await readMountGuardState(page);
    const quiet = snap.pending === 0 && snap.focus === lastFocus && snap.scroll === lastScroll;
    if (!quiet) {
      lastFocus = snap.focus;
      lastScroll = snap.scroll;
      quietSince = Date.now();
    } else if (Date.now() - quietSince >= 40) {
      return;
    }
    await page.waitForTimeout(20);
  }
}

async function readPageLoadGuardState(page: Page): Promise<PageLoadGuardState> {
  return page.evaluate((nestedSelector) => {
    const recorded = (window as Window & { __mimicGr008?: { focus: number; scroll: number } })
      .__mimicGr008 ?? { focus: 0, scroll: 0 };
    const active = document.activeElement;
    return {
      scrollY: window.scrollY,
      activeElementIsBody: active === document.body || active === null,
      nestedDemoPanel: document.querySelector(nestedSelector) !== null,
      unrequestedFocusWithoutPreventScroll: recorded.focus,
      unrequestedScroll: recorded.scroll,
    };
  }, NESTED_DEMO_PANEL_SELECTOR);
}

async function assertPageLoadGuards(page: Page): Promise<void> {
  const error = pageLoadGuardError(await readPageLoadGuardState(page));
  expect(error).toBe(null);
}

async function assertOpenDialogNames(page: Page): Promise<void> {
  const unnamed = await page.evaluate((selector) => {
    const dialogs = [...document.querySelectorAll(selector)];
    return dialogs
      .filter((dialog) => {
        const label = dialog.getAttribute("aria-label")?.trim() ?? "";
        if (label) return false;
        const labelledBy = dialog.getAttribute("aria-labelledby")?.trim() ?? "";
        if (!labelledBy) return true;
        return labelledBy.split(/\s+/).some((id) => {
          const target = document.getElementById(id);
          return !target || !(target.textContent ?? "").trim();
        });
      })
      .map((dialog) => dialog.getAttribute("role") ?? dialog.tagName.toLowerCase());
  }, OPEN_DIALOG_SELECTOR);
  expect(unnamed, "GR-010 opened dialogs need a non-empty accessible name").toEqual([]);
}

async function assertNoNestedDemoPanels(page: Page): Promise<void> {
  const nested = await page.evaluate(
    (nestedSelector) => document.querySelector(nestedSelector) !== null,
    NESTED_DEMO_PANEL_SELECTOR,
  );
  expect(nested, "GR-011 nested [data-demo-panel] [data-demo-panel] is forbidden").toBe(false);
}

async function checkRenderedPage(
  page: Page,
  path: string,
  viewport: "desktop" | "mobile",
): Promise<void> {
  await ensurePageLoadHooks(page);
  const response = await page.goto(new URL(path, BASE_URL).href, {
    waitUntil: "load",
  });
  expect(response?.ok()).toBeTruthy();
  await waitForDemoHydration(page);
  await assertPageLoadGuards(page);
  await assertOpenDialogNames(page);
  await waitForMountQuiescence(page);
  await assertPageLoadGuards(page);
  await applyColorMode(page, "light");
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "light");
  await expect(page.locator("h1")).toBeVisible();
  const pageScan = await page.evaluate(collectOverflowAndDemoFrame);
  expect(pageScan.overflow).toBeLessThanOrEqual(1);
  expect(pageScan.demoIssues, pageScan.demoIssues.join("\n")).toEqual([]);
  expect(await seriousViolations(page)).toEqual([]);
  await assertSpacingScale(page);
  await assertComponentContracts(page);
  await assertTypographyRoles(page, viewport);
  await assertCrapInvariants(page, viewport);
  await assertNoHitEncroachment(page);
  if (path === "./" || path === "./index.html") {
    await assertHubLinkTapTargets(page);
  }

  await applyColorMode(page, "dark");
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  expect(await seriousViolations(page, ["color-contrast"])).toEqual([]);
  await assertCrapContrast(page);
}

async function checkDemoSpacing(page: Page): Promise<void> {
  const demos = page.locator("[data-demo-id]");
  const count = await demos.count();
  for (let index = 0; index < count; index += 1) {
    const demo = demos.nth(index);
    await waitForIslandHydration(demo);
    const before = demo.getByRole("tab", { name: /Before/ }).first();
    if (await before.count()) {
      await before.click();
      await expect(demo).toHaveAttribute("data-demo-state", "before");
      await assertNoNestedDemoPanels(page);
      await assertOpenDialogNames(page);
      await assertSpacingScale(page);
      await assertTypographyRoles(page, "desktop");
      await assertNoHitEncroachment(page);
    }
    const after = demo.getByRole("tab", { name: /After/ }).first();
    if (await after.count()) {
      await after.click();
      await expect(demo).toHaveAttribute("data-demo-state", "after");
      await assertNoNestedDemoPanels(page);
      await assertOpenDialogNames(page);
      await assertSpacingScale(page);
      await assertTypographyRoles(page, "desktop");
      await assertNoHitEncroachment(page);
    }
  }
}

async function checkThemeDesktopExtras(page: Page, path: string): Promise<void> {
  if (path.includes("01-visual-hierarchy")) {
    const demo = page.locator('[data-demo-id="plan-card"]');
    await waitForIslandHydration(demo);
    await expect(demo).toHaveAttribute("data-demo-state", "after");
    await demo.getByRole("tab", { name: "Before（全部同じ強さ）" }).click();
    await expect(demo).toHaveAttribute("data-demo-state", "before");
    await assertSpacingScale(page);
    await assertTypographyRoles(page, "desktop");
    await page.reload({ waitUntil: "domcontentloaded" });
    await applyColorMode(page, "light");
    await assertTypographyRoles(page, "desktop");
    for (const css of [
      "h1, h1[data-salience] { font-weight: 400 !important; }",
      "h2, h2[data-salience] { font-weight: 400 !important; }",
      "p, p[data-salience] { font-weight: 700 !important; }",
    ]) {
      await page.reload({ waitUntil: "domcontentloaded" });
      await applyColorMode(page, "light");
      await page.addStyleTag({ content: css });
      const issues = await collectTypographyIssues(page, "desktop");
      expect(issues.length).toBeGreaterThan(0);
    }
    for (const css of [
      "#terms { padding: 16px !important; }",
      "#terms > dl > div + div { margin-top: 8px !important; }",
    ]) {
      await page.reload({ waitUntil: "domcontentloaded" });
      await applyColorMode(page, "light");
      await page.addStyleTag({ content: css });
      const issues = await collectSpacingIssues(page);
      expect(issues.length).toBeGreaterThan(0);
    }
    // Browser Rule 5 violation detection (including repeated items after an h2).
    await page.reload({ waitUntil: "domcontentloaded" });
    await applyColorMode(page, "light");
    await page.evaluate(() => {
      const sec = document.createElement("section");
      sec.setAttribute("data-coupling", "group");
      sec.innerHTML =
        '<h2>Injected</h2><div data-coupling="group"><p>A</p></div><div data-coupling="group"><p>B</p></div>';
      document.querySelector("main")?.appendChild(sec);
    });
    const rule5Issues = await collectCrapIssues(page, "desktop", "all");
    expect(rule5Issues.some((msg) => msg.includes("Rule 5"))).toBe(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await applyColorMode(page, "light");
  }
  if (path.includes("09-mobile-touch-thumb-zone")) {
    const lanes = page.locator("#lanes [data-archetype='PlatformLaneSpec']");
    await waitForIslandHydration(page.locator("#lanes [role='tablist']"));
    await expect(lanes).toHaveCount(4);
    await expect(page.locator("#lanes [data-platform-tabs='ready']")).toBeVisible();
    await expect(page.locator("#lanes").getByText("対象外。").first()).toBeVisible();
    await page.locator("#lanes").getByRole("tab", { name: "iOS" }).click();
    await expect(page.locator("#lanes").getByText("44×44 pt のヒット領域を守る。")).toBeVisible();
    await assertDemoTypographyBehavior(page);
  }
}

function designGateWorkerCount(): number {
  const fromEnv = Number(process.env.DESIGN_GATE_WORKERS);
  if (Number.isInteger(fromEnv) && fromEnv > 0) return Math.min(6, Math.max(1, fromEnv));
  return Math.min(6, Math.max(4, cpus().length || 1));
}

function formatGateError(error: unknown): string {
  if (error instanceof Error) return error.stack ?? error.message;
  return String(error);
}

const preview = spawn("bun", ["tools/preview-static.ts"], { stdio: "inherit" });
let browser: Browser | undefined;

try {
  const chromiumPath = resolveChromiumPath();
  const launchBrowser = chromium.launch({
    ...(chromiumPath ? { executablePath: chromiumPath } : {}),
    args: [
      "--disable-dev-shm-usage",
      "--disable-extensions",
      "--disable-background-networking",
      "--disable-sync",
      "--mute-audio",
      "--no-first-run",
      "--no-sandbox",
    ],
  });
  try {
    const [, launched] = await Promise.all([waitForServer(), launchBrowser]);
    browser = launched;
  } catch (error) {
    browser = await launchBrowser.catch(() => undefined);
    throw error;
  }

  const workerCount = designGateWorkerCount();
  const jobs = viewports.flatMap((viewport) =>
    pages.map((path) => ({
      viewport,
      path,
      desktopTheme: viewport.name === "desktop" && themePages.has(path),
    })),
  );
  const failures: Array<{ key: string; message: string }> = [];
  let nextJob = 0;

  if (!browser) throw new Error("Chromium failed to launch");
  const launched = browser;
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      const context = await launched.newContext({
        viewport: { width: 1280, height: 720 },
        baseURL: BASE_URL,
      });
      const page = await context.newPage();
      try {
        while (true) {
          const jobIndex = nextJob;
          nextJob += 1;
          const job = jobs[jobIndex];
          if (!job) break;
          const key = `${job.viewport.name} ${job.path}`;
          try {
            await page.setViewportSize({
              width: job.viewport.width,
              height: job.viewport.height,
            });
            await checkRenderedPage(page, job.path, job.viewport.name);
            if (job.desktopTheme) {
              await applyColorMode(page, "light");
              await checkDemoSpacing(page);
              await checkThemeDesktopExtras(page, job.path);
              console.log(`ok light+dark desktop theme ${job.path}`);
            } else {
              console.log(`ok light+dark ${job.viewport.name} ${job.path}`);
            }
          } catch (error) {
            failures.push({ key, message: formatGateError(error) });
          }
        }
      } finally {
        await context.close();
      }
    }),
  );

  if (failures.length) {
    failures.sort((left, right) => left.key.localeCompare(right.key));
    throw new Error(failures.map((failure) => `${failure.key}\n${failure.message}`).join("\n\n"));
  }

  const interaction = await launched.newContext({
    viewport: { width: 1280, height: 720 },
    baseURL: BASE_URL,
  });
  const page = await interaction.newPage();
  await ensurePageLoadHooks(page);
  await page.goto(new URL("./", BASE_URL).href, { waitUntil: "domcontentloaded" });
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
  await expect(page.locator("main .theme-card")).toHaveCount(THEME_COUNT);
  await expect(page.locator("main h2")).toHaveCount(CATEGORY_COUNT);
  await expect(page.locator("#category-visual-brand .theme-card h3").first()).toHaveText(
    "視覚的階層",
  );
  await expect(page.locator(".category-toc a").first()).toHaveText("視覚・ブランド");
  await expect(page.locator(".metric")).toHaveCount(0);
  await expect(page.getByRole("tablist", { name: "フェーズ絞り込み" })).toHaveCount(0);
  await assertHeaderAndTabHitAreas(page);
  await assertHubLinkTapTargets(page);
  await assertNoHitEncroachment(page);
  await page.goto(new URL("./themes/01-visual-hierarchy/", BASE_URL).href, {
    waitUntil: "domcontentloaded",
  });
  await expect(page.locator("h1")).toHaveText("視覚的階層（Visual Hierarchy）");
  await expect(page.locator("#lanes [data-platform-tabs='ready']")).toBeVisible();
  await assertMinHitArea(page.locator("#lanes [role='tab']").first());
  await assertNoHitEncroachment(page);

  // JF-03 browser violation tests on desktop platform page (declared gap + box distance)
  await page.goto(new URL("./platforms/ios/", BASE_URL).href, { waitUntil: "domcontentloaded" });
  await applyColorMode(page, "light");
  await page.addStyleTag({
    content:
      '.ref-index.ref-index-links[data-layout="row"] { column-gap: var(--space-24) !important; }',
  });
  const jf03DeclaredIssues = await collectSpacingIssues(page);
  expect(
    jf03DeclaredIssues.some(
      (msg) => msg.includes("JF-03 grid") && msg.includes("expects row=8px col=16px"),
    ),
    jf03DeclaredIssues.join("\n"),
  ).toBe(true);

  await page.reload({ waitUntil: "domcontentloaded" });
  await applyColorMode(page, "light");
  await page.addStyleTag({
    content:
      '.ref-index.ref-index-links[data-layout="row"] > a:nth-child(2) { transform: translateX(6px) !important; }',
  });
  const jf03DistanceIssues = await collectSpacingIssues(page);
  expect(
    jf03DistanceIssues.some(
      (msg) =>
        msg.includes("Rule 1:") &&
        msg.includes("grid column distance") &&
        msg.includes("does not match declared column-gap 16px"),
    ),
    jf03DistanceIssues.join("\n"),
  ).toBe(true);

  await interaction.close();

  const mobile = await launched.newContext({
    viewport: { width: 390, height: 844 },
    baseURL: BASE_URL,
  });
  const mobilePage = await mobile.newPage();
  await ensurePageLoadHooks(mobilePage);
  await mobilePage.goto(new URL("./", BASE_URL).href, { waitUntil: "domcontentloaded" });
  const menu = mobilePage.locator("[data-nav-toggle]");
  await expect(menu).toBeVisible();
  await assertMinHitArea(mobilePage.locator("[data-theme-toggle]"));
  await assertMinHitArea(menu);
  await menu.focus();
  await mobilePage.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(mobilePage.locator("#primary-nav")).toBeVisible();
  await expect(mobilePage.locator("#primary-nav a").first()).toBeFocused();
  await expect(mobilePage.locator("#primary-nav a").first()).toHaveText("学習ハブ");
  const mobileNav = await mobilePage.locator("#primary-nav").evaluate((el) => {
    return getComputedStyle(el).flexDirection;
  });
  expect(mobileNav).toBe("column");
  await assertNoHitEncroachment(mobilePage);
  await mobilePage.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
  await menu.click();
  await expect(mobilePage.locator("#primary-nav a").first()).toBeFocused();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
  await mobile.close();

  const clsContext = await launched.newContext({
    viewport: { width: 1280, height: 800 },
    baseURL: BASE_URL,
  });
  const clsPage = await clsContext.newPage();
  await clsPage.addInitScript(() => {
    const state = window as Window & { __cls?: number };
    state.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
        if (!shift.hadRecentInput) state.__cls = (state.__cls ?? 0) + (shift.value ?? 0);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await clsPage.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") {
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
    await route.continue();
  });
  await clsPage.goto(new URL("./themes/01-visual-hierarchy/", BASE_URL).href, {
    waitUntil: "domcontentloaded",
  });
  await expect(clsPage.locator("#lanes [role='tablist']")).toBeVisible();
  await expect(clsPage.locator("#lanes").getByRole("tabpanel")).toHaveCount(1);
  const lanesBefore = await clsPage.locator("#lanes").boundingBox();
  await clsPage.waitForLoadState("networkidle");
  const lanesAfter = await clsPage.locator("#lanes").boundingBox();
  const cls = await clsPage.evaluate(() => (window as Window & { __cls?: number }).__cls ?? 0);
  expect(cls).toBeLessThanOrEqual(0.1);
  expect(Math.abs((lanesAfter?.height ?? 0) - (lanesBefore?.height ?? 0))).toBeLessThanOrEqual(1);
  await clsContext.close();

  for (const path of ["/mimic/agent/rules.json", "/mimic/agent/llms.txt", "/mimic/agent/ios.md"]) {
    const response = await fetch(`http://127.0.0.1:${PREVIEW_PORT}${path}`);
    expect(response.ok).toBeTruthy();
  }

  console.log("design gate passed");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  preview.kill();
}
