import { expect, type Locator, type Page } from "@playwright/test";

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "summary",
  "[role='tab']",
  "[role='button']",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

export async function measureControlBox(
  target: Locator,
): Promise<{ width: number; height: number }> {
  const box = await target.boundingBox();
  return { width: box?.width ?? 0, height: box?.height ?? 0 };
}

export async function assertMinHitArea(target: Locator, minHit = 44): Promise<void> {
  const box = await measureControlBox(target);
  expect(box.width).toBeGreaterThanOrEqual(minHit);
  expect(box.height).toBeGreaterThanOrEqual(minHit);
}

export async function assertNoHitEncroachment(page: Page): Promise<void> {
  const issues = await page.evaluate((selector) => {
    const found: string[] = [];
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const isVisible = (el: Element) => {
      const style = getComputedStyle(el);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.pointerEvents === "none"
      ) {
        return false;
      }
      if (style.opacity === "0") return false;
      if (style.clip !== "auto" && style.clip !== "") return false;
      if (style.clipPath !== "none" && style.clipPath !== "") return false;
      const rect = el.getBoundingClientRect();
      return rect.width >= 2 && rect.height >= 2;
    };

    const describe = (el: Element) => {
      const id = el.id ? `#${el.id}` : "";
      const cls = el.classList.length ? `.${Array.from(el.classList).slice(0, 3).join(".")}` : "";
      const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32);
      return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` "${text}"` : ""}`;
    };

    const ownsPoint = (control: Element, node: Element | null) => {
      if (!node) return false;
      return node === control || control.contains(node);
    };

    const controls = Array.from(document.querySelectorAll(selector)).filter((el) => {
      if (!isVisible(el)) return false;
      if (el instanceof HTMLButtonElement && el.disabled) return false;
      if (el instanceof HTMLInputElement && el.disabled) return false;
      return true;
    });

    for (const control of controls) {
      const rect = control.getBoundingClientRect();
      const insetX = Math.min(2, Math.max(0, rect.width / 2 - 0.5));
      const insetY = Math.min(2, Math.max(0, rect.height / 2 - 0.5));
      const points: Array<[string, number, number]> = [
        ["center", rect.left + rect.width / 2, rect.top + rect.height / 2],
        ["top", rect.left + rect.width / 2, rect.top + insetY],
        ["bottom", rect.left + rect.width / 2, rect.bottom - insetY],
        ["left", rect.left + insetX, rect.top + rect.height / 2],
        ["right", rect.right - insetX, rect.top + rect.height / 2],
      ];

      for (const [edge, x, y] of points) {
        if (x < 0 || y < 0 || x >= viewportWidth || y >= viewportHeight) continue;
        const hit = document.elementFromPoint(x, y);
        if (ownsPoint(control, hit)) continue;
        found.push(
          `${describe(control)} ${edge} point (${x.toFixed(1)}, ${y.toFixed(1)}) hit ${
            hit ? describe(hit) : "nothing"
          }`,
        );
      }
    }

    return found;
  }, INTERACTIVE_SELECTOR);

  expect(issues, issues.join("\n")).toEqual([]);
}

export async function assertHubLinkTapTargets(page: Page): Promise<void> {
  const links = page.locator(".phase-toc a, .hub-aux a");
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    await assertMinHitArea(links.nth(index));
  }
}

export async function assertHeaderAndTabHitAreas(page: Page): Promise<void> {
  const themeToggle = page.locator("[data-theme-toggle]");
  await expect(themeToggle).toBeVisible();
  await assertMinHitArea(themeToggle);

  const menu = page.locator("[data-nav-toggle]");
  if (await menu.isVisible()) {
    await assertMinHitArea(menu);
  }

  const tab = page.locator("#lanes [role='tab']").first();
  if (await tab.count()) {
    await expect(tab).toBeVisible();
    await assertMinHitArea(tab);
  }
}
