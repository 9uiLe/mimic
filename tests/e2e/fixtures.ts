import { type BrowserContext, test as base, expect, type Locator } from "@playwright/test";

type WorkerFixtures = {
  sharedContext: BrowserContext;
};

// biome-ignore lint/complexity/noBannedTypes: Playwright's extend() uses {} for an empty fixture map.
export const test = base.extend<{}, WorkerFixtures>({
  sharedContext: [
    async ({ browser }, use) => {
      const context = await browser.newContext();
      await use(context);
      await context.close();
    },
    { scope: "worker" },
  ],
  page: async ({ sharedContext, viewport }, use) => {
    const page = await sharedContext.newPage();
    if (viewport) await page.setViewportSize(viewport);
    await use(page);
    await page.close();
  },
});

export async function waitForIslandHydration(target: Locator): Promise<void> {
  await target.scrollIntoViewIfNeeded();
  const island = target.locator("xpath=ancestor-or-self::astro-island");
  if ((await island.count()) === 0) return;
  await expect(island.first()).not.toHaveAttribute("ssr");
}

export { expect } from "@playwright/test";
