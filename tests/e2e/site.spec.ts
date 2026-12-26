import AxeBuilder from "@axe-core/playwright";
import { auditedPages, auditedThemePages } from "../../tools/audited-pages";
import { assertCrapInvariants } from "./crap";
import { expect, test } from "./fixtures";
import { assertSpacingScale } from "./spacing";
import { assertDemoTypographyBehavior, assertTypographyRoles } from "./typography";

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
      }
      const after = demo.getByRole("tab", { name: /After/ }).first();
      if (await after.count()) {
        await after.click();
        await expect(demo).toHaveAttribute("data-demo-state", "after");
        await assertSpacingScale(page);
        await assertTypographyRoles(page, "desktop");
      }
    }
  });
}

test("platform lane matrix shows all four lanes", async ({ page }) => {
  await page.goto("./themes/09-mobile-touch-thumb-zone/", { waitUntil: "domcontentloaded" });
  const lanes = page.locator("#lanes [data-archetype='PlatformLaneSpec']");
  await expect(lanes).toHaveCount(4);
  await expect(page.locator("#lanes").getByText("対象外。").first()).toBeVisible();
  await expect(page.locator("#lanes").getByText("44×44 pt のヒット領域を守る。")).toBeVisible();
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
  await expect(toggle).toHaveText("ダークモード");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveText("ダークモード");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  await page.locator("[data-theme-toggle]").click();
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "light");
  await expect(page.locator("[data-theme-toggle]")).toHaveAttribute("aria-pressed", "false");
});

test("agent outputs are served under /mimic/agent", async ({ request }) => {
  const rules = await request.get("/mimic/agent/rules.json");
  expect(rules.ok()).toBeTruthy();
  const llms = await request.get("/mimic/agent/llms.txt");
  expect(llms.ok()).toBeTruthy();
  const ios = await request.get("/mimic/agent/ios.md");
  expect(ios.ok()).toBeTruthy();
});
