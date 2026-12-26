import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { cpus } from "node:os";
import AxeBuilder from "@axe-core/playwright";
import { type Browser, chromium, expect, type Page } from "@playwright/test";
import { assertCrapInvariants } from "../tests/e2e/crap";
import { assertSpacingScale } from "../tests/e2e/spacing";
import { assertDemoTypographyBehavior, assertTypographyRoles } from "../tests/e2e/typography";
import { auditedPages, auditedThemePages } from "./audited-pages";

const BASE_URL = "http://127.0.0.1:4321/mimic/";
const pages = await auditedPages();
const viewports = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 },
];
const colorModes = ["light", "dark"] as const;
const themePages = await auditedThemePages();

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
  await page.evaluate((theme) => {
    localStorage.removeItem("mimic-theme");
    document.documentElement.setAttribute("data-theme", theme);
  }, mode);
}

async function checkRenderedPage(
  page: Page,
  path: string,
  viewport: "desktop" | "mobile",
  mode: "light" | "dark",
): Promise<void> {
  await page.emulateMedia({ colorScheme: mode });
  const response = await page.goto(new URL(path, BASE_URL).href, {
    waitUntil: "domcontentloaded",
  });
  expect(response?.ok()).toBeTruthy();
  await applyColorMode(page, mode);
  await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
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
  await assertTypographyRoles(page, viewport);
  await assertCrapInvariants(page, viewport);
}

async function checkDemoSpacing(page: Page, path: string): Promise<void> {
  await page.goto(new URL(path, BASE_URL).href, { waitUntil: "domcontentloaded" });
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
    }
    const after = demo.getByRole("tab", { name: /After/ }).first();
    if (await after.count()) {
      await after.click();
      await expect(demo).toHaveAttribute("data-demo-state", "after");
      await assertSpacingScale(page);
      await assertTypographyRoles(page, "desktop");
    }
  }
}

const preview = spawn("bun", ["tools/preview-static.ts"], { stdio: "inherit" });
let browser: Browser | undefined;

try {
  await waitForServer();
  const chromiumPath = resolveChromiumPath();
  browser = await chromium.launch({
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

  const workerCount = Math.max(1, cpus().length);
  const renderJobs = colorModes.flatMap((mode) =>
    viewports.flatMap((viewport) =>
      pages.map((path) => ({ kind: "render" as const, viewport, path, mode })),
    ),
  );
  const demoJobs = themePages.map((path) => ({ kind: "demo" as const, path }));
  const jobs = [...renderJobs, ...demoJobs];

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
          const job = jobs.shift();
          if (!job) break;
          if (job.kind === "render") {
            await page.setViewportSize({
              width: job.viewport.width,
              height: job.viewport.height,
            });
            await checkRenderedPage(
              page,
              job.path,
              job.viewport.name as "desktop" | "mobile",
              job.mode,
            );
            console.log(`ok ${job.mode} ${job.viewport.name} ${job.path}`);
          } else {
            await page.setViewportSize({ width: 1280, height: 720 });
            await checkDemoSpacing(page, job.path);
            console.log(`ok demo spacing ${job.path}`);
          }
        }
      } finally {
        await context.close();
      }
    }),
  );

  const interaction = await launched.newContext({
    viewport: { width: 1280, height: 720 },
    baseURL: BASE_URL,
  });
  const page = await interaction.newPage();
  await page.goto(new URL("./themes/01-visual-hierarchy/", BASE_URL).href, {
    waitUntil: "domcontentloaded",
  });
  const demo = page.locator('[data-demo-id="plan-card"]');
  await expect(demo).toHaveAttribute("data-demo-state", "after");
  await demo.getByRole("tab", { name: "Before（全部同じ強さ）" }).click();
  await expect(demo).toHaveAttribute("data-demo-state", "before");
  await assertSpacingScale(page);
  await assertTypographyRoles(page, "desktop");

  await page.goto(new URL("./themes/09-mobile-touch-thumb-zone/", BASE_URL).href, {
    waitUntil: "domcontentloaded",
  });
  const lanes = page.locator("#lanes [data-archetype='PlatformLaneSpec']");
  await expect(lanes).toHaveCount(4);
  await expect(page.locator("#lanes").getByText("対象外。").first()).toBeVisible();
  await expect(page.locator("#lanes").getByText("44×44 pt のヒット領域を守る。")).toBeVisible();
  await assertDemoTypographyBehavior(page);

  await page.goto(new URL("./", BASE_URL).href, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.removeItem("mimic-theme"));
  await page.reload({ waitUntil: "domcontentloaded" });
  const toggle = page.locator("[data-theme-toggle]");
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const darkAxe = await new AxeBuilder({ page })
    .setLegacyMode()
    .options({ resultTypes: ["violations"] })
    .analyze();
  expect(
    darkAxe.violations.filter((item) => item.impact === "serious" || item.impact === "critical"),
  ).toEqual([]);
  await page.locator("[data-theme-toggle]").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await interaction.close();

  for (const path of ["/mimic/agent/rules.json", "/mimic/agent/llms.txt", "/mimic/agent/ios.md"]) {
    const response = await fetch(`http://127.0.0.1:4321${path}`);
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
