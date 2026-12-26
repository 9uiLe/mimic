import { expect, type Locator, type Page } from "@playwright/test";

export type HitAreaMetrics = {
  visualWidth: number;
  visualHeight: number;
  hitWidth: number;
  hitHeight: number;
};

export async function measureHitArea(target: Locator): Promise<HitAreaMetrics> {
  return target.evaluate((el) => {
    const visual = el.getBoundingClientRect();
    let left = visual.left;
    let right = visual.right;
    let top = visual.top;
    let bottom = visual.bottom;

    const after = getComputedStyle(el, "::after");
    const afterVisible =
      after.content !== "none" &&
      after.content !== "normal" &&
      after.position === "absolute" &&
      after.pointerEvents !== "none";
    if (afterVisible) {
      const width = Number.parseFloat(after.width);
      const height = Number.parseFloat(after.height);
      const minWidth = Number.parseFloat(after.minWidth);
      const minHeight = Number.parseFloat(after.minHeight);
      const hitW = Math.max(
        Number.isFinite(width) ? width : 0,
        Number.isFinite(minWidth) ? minWidth : 0,
      );
      const hitH = Math.max(
        Number.isFinite(height) ? height : 0,
        Number.isFinite(minHeight) ? minHeight : 0,
      );
      if (hitW > 0 && hitH > 0) {
        const cx = visual.left + visual.width / 2;
        const cy = visual.top + visual.height / 2;
        left = Math.min(left, cx - hitW / 2);
        right = Math.max(right, cx + hitW / 2);
        top = Math.min(top, cy - hitH / 2);
        bottom = Math.max(bottom, cy + hitH / 2);
      }
    }

    return {
      visualWidth: visual.width,
      visualHeight: visual.height,
      hitWidth: right - left,
      hitHeight: bottom - top,
    };
  });
}

export async function assertCompactHitArea(
  target: Locator,
  options: { maxVisualHeight: number; minHit?: number } = { maxVisualHeight: 36 },
): Promise<HitAreaMetrics> {
  const metrics = await measureHitArea(target);
  const minHit = options.minHit ?? 44;
  expect(metrics.hitWidth).toBeGreaterThanOrEqual(minHit);
  expect(metrics.hitHeight).toBeGreaterThanOrEqual(minHit);
  expect(metrics.visualHeight).toBeLessThanOrEqual(options.maxVisualHeight + 0.5);
  return metrics;
}

export async function assertHeaderAndTabHitAreas(page: Page): Promise<void> {
  const themeToggle = page.locator("[data-theme-toggle]");
  await expect(themeToggle).toBeVisible();
  await assertCompactHitArea(themeToggle, { maxVisualHeight: 36 });

  const menu = page.locator("[data-nav-toggle]");
  if (await menu.isVisible()) {
    await assertCompactHitArea(menu, { maxVisualHeight: 36 });
  }

  const tab = page.locator("#lanes [role='tab']").first();
  if (await tab.count()) {
    await expect(tab).toBeVisible();
    await assertCompactHitArea(tab, { maxVisualHeight: 36 });
  }

  const secondary = page.locator(".cta-secondary, .cta-flat, .segmented button").first();
  if ((await secondary.count()) && (await secondary.isVisible())) {
    await assertCompactHitArea(secondary, { maxVisualHeight: 36 });
  }
}
