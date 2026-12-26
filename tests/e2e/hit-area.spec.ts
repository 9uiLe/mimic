import { expect, test } from "./fixtures";
import { assertNoHitEncroachment } from "./hit-area";

test("hit-area guard fails when a below-fold sibling ::after steals the visible box", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.setContent(`
    <style>
      html, body { margin: 0; }
      .below-fold { margin-top: 1600px; display: flex; gap: 4px; }
      .below-fold button {
        position: relative;
        width: 33px;
        height: 36px;
        padding: 0;
      }
      .below-fold button::after {
        content: "";
        position: absolute;
        left: 50%;
        top: 50%;
        width: 44px;
        height: 44px;
        transform: translate(-50%, -50%);
      }
    </style>
    <div class="below-fold">
      <button type="button" id="day">日</button>
      <button type="button" id="week">週</button>
    </div>
  `);

  const day = page.locator("#day");
  const box = await day.boundingBox();
  expect(box?.y ?? 0).toBeGreaterThan(720);

  let failed = false;
  let message = "";
  try {
    await assertNoHitEncroachment(page);
  } catch (error) {
    failed = true;
    message = error instanceof Error ? error.message : String(error);
  }
  expect(failed).toBe(true);
  expect(message.length).toBeGreaterThan(0);
});

test("hit-area guard passes for a healthy control on the 1280x720 bottom edge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.setContent(`
    <style>
      html, body { margin: 0; }
      button {
        position: absolute;
        top: 717.8px;
        left: 560px;
        width: 160px;
        height: 44px;
      }
    </style>
    <button type="button" id="edge">Bottom edge</button>
  `);

  const sampleY = await page.locator("#edge").evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return rect.top + 2;
  });
  expect(sampleY).toBeGreaterThan(719);
  expect(sampleY).toBeLessThan(720);

  await assertNoHitEncroachment(page);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("hit-area guard allows a dismiss scrim under an open menu", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.setContent(`
    <style>
      html, body { margin: 0; }
      .stage { position: relative; width: 304px; height: 272px; }
      .scrim { position: absolute; inset: 0; border: 0; padding: 0; background: transparent; }
      .menu { position: absolute; z-index: 2; top: 56px; right: 8px; width: 168px; }
      .menu button { display: block; width: 100%; min-height: 44px; }
    </style>
    <div class="stage">
      <button type="button" class="scrim" aria-label="メニューの外側をタップして閉じる"></button>
      <div role="menu" class="menu">
        <button type="button" role="menuitem">複製を作成</button>
      </div>
    </div>
  `);

  await assertNoHitEncroachment(page);
});
