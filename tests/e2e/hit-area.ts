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
    const originalX = window.scrollX;
    const originalY = window.scrollY;
    const scrolled = Array.from(document.querySelectorAll("*"))
      .filter((el) => el.scrollTop !== 0 || el.scrollLeft !== 0)
      .map((el) => ({ el, top: el.scrollTop, left: el.scrollLeft }));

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
      if (el.closest("[inert], [aria-hidden='true']")) return false;
      const rect = el.getBoundingClientRect();
      return rect.width >= 2 && rect.height >= 2;
    };

    const visualRects = (el: Element) => {
      const rects = Array.from(el.getClientRects()).filter(
        (rect) => rect.width >= 2 && rect.height >= 2,
      );
      return rects.length > 0 ? rects : [el.getBoundingClientRect()];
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

    const fullyContains = (outer: Element, inner: Element) => {
      const outerRect = outer.getBoundingClientRect();
      const innerRect = inner.getBoundingClientRect();
      return (
        innerRect.width > 0 &&
        innerRect.height > 0 &&
        innerRect.left >= outerRect.left - 0.5 &&
        innerRect.right <= outerRect.right + 0.5 &&
        innerRect.top >= outerRect.top - 0.5 &&
        innerRect.bottom <= outerRect.bottom + 0.5
      );
    };

    const overlayRoot = (node: Element | null) =>
      node?.closest("[role='menu'], [role='dialog'], [role='alertdialog'], [aria-modal='true']") ??
      null;

    const isStackedOverlayHit = (control: Element, node: Element | null) => {
      if (!node || ownsPoint(control, node)) return false;
      const other = node.closest(selector);
      if (other && other !== control && fullyContains(control, other)) return true;
      const overlay = overlayRoot(node);
      return Boolean(overlay && overlay !== control && fullyContains(control, overlay));
    };

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

    const pointInControl = (rect: DOMRect, x: number, y: number) =>
      x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

    const bringIntoView = (control: Element) => {
      if (!(control instanceof HTMLElement) && !(control instanceof SVGElement)) return;
      control.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      const rect = control.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fullyVisible =
        rect.top >= 1 && rect.left >= 1 && rect.bottom <= vh - 1 && rect.right <= vw - 1;
      if (!fullyVisible) {
        control.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      }
    };

    const samplePoint = (rect: DOMRect, x: number, y: number): [number, number] | null => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minX = 1;
      const minY = 1;
      const maxX = Math.max(minX, vw - 2);
      const maxY = Math.max(minY, vh - 2);
      let sx = x;
      let sy = y;
      if (sx < minX || sy < minY || sx > maxX || sy > maxY) {
        sx = clamp(sx, minX, maxX);
        sy = clamp(sy, minY, maxY);
      }
      if (pointInControl(rect, sx, sy)) return [sx, sy];

      const visibleLeft = Math.max(rect.left, minX);
      const visibleRight = Math.min(rect.right, maxX);
      const visibleTop = Math.max(rect.top, minY);
      const visibleBottom = Math.min(rect.bottom, maxY);
      if (visibleRight - visibleLeft < 1 || visibleBottom - visibleTop < 1) return null;
      return [
        clamp(x, visibleLeft + 0.5, visibleRight - 0.5),
        clamp(y, visibleTop + 0.5, visibleBottom - 0.5),
      ];
    };

    try {
      const controls = Array.from(document.querySelectorAll(selector)).filter((el) => {
        if (!isVisible(el)) return false;
        if (el instanceof HTMLButtonElement && el.disabled) return false;
        if (el instanceof HTMLInputElement && el.disabled) return false;
        return true;
      });

      for (const control of controls) {
        bringIntoView(control);
        const rect = control.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) {
          continue;
        }

        for (const fragment of visualRects(control)) {
          const insetX = Math.min(2, Math.max(0, fragment.width / 2 - 0.5));
          const insetY = Math.min(2, Math.max(0, fragment.height / 2 - 0.5));
          const points: Array<[string, number, number]> = [
            ["center", fragment.left + fragment.width / 2, fragment.top + fragment.height / 2],
            ["top", fragment.left + fragment.width / 2, fragment.top + insetY],
            ["bottom", fragment.left + fragment.width / 2, fragment.bottom - insetY],
            ["left", fragment.left + insetX, fragment.top + fragment.height / 2],
            ["right", fragment.right - insetX, fragment.top + fragment.height / 2],
          ];

          for (const [edge, x, y] of points) {
            const sampled = samplePoint(fragment, x, y);
            if (!sampled) {
              found.push(
                `${describe(control)} ${edge} point (${x.toFixed(1)}, ${y.toFixed(1)}) stayed outside the viewport`,
              );
              continue;
            }
            const [sx, sy] = sampled;
            let hit = document.elementFromPoint(sx, sy);
            if (!hit) {
              const retry = samplePoint(
                fragment,
                fragment.left + fragment.width / 2,
                fragment.top + fragment.height / 2,
              );
              if (retry) hit = document.elementFromPoint(retry[0], retry[1]);
            }
            if (ownsPoint(control, hit) || isStackedOverlayHit(control, hit)) continue;
            found.push(
              `${describe(control)} ${edge} point (${sx.toFixed(1)}, ${sy.toFixed(1)}) hit ${
                hit ? describe(hit) : "nothing"
              }`,
            );
          }
        }
      }
    } finally {
      for (const item of scrolled) {
        item.el.scrollTop = item.top;
        item.el.scrollLeft = item.left;
      }
      window.scrollTo(originalX, originalY);
    }

    return found;
  }, INTERACTIVE_SELECTOR);

  expect(issues, issues.join("\n")).toEqual([]);
}

export async function assertHubLinkTapTargets(page: Page): Promise<void> {
  const links = page.locator(".category-toc a, .hub-aux a");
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
