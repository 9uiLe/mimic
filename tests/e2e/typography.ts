import { expect, type Page } from "@playwright/test";
import {
  DEMO_MEASURE_BODY_PX,
  DEMO_TYPE_ROLE_SPECS,
  demoRoleTuple,
  demoRoleTuples,
  MEASURE_BODY_PX,
  renderedRoleTuples,
  roleTuple,
  TYPE_EMPHASIS_SELECTOR,
  TYPE_EMPHASIS_WEIGHT,
  TYPOGRAPHY_EXEMPT_REASONS,
} from "../../tools/typography";
import { waitForIslandHydration } from "./fixtures";

const SIZE_TOLERANCE = 0.6;
const LINE_TOLERANCE = 0.8;
const TRACKING_TOLERANCE = 0.4;

export async function collectTypographyIssues(
  page: Page,
  viewport: "desktop" | "mobile",
): Promise<string[]> {
  const tuples = renderedRoleTuples(viewport);
  const demoTuples = demoRoleTuples(viewport);
  const pageH2SizePx = roleTuple("h2", viewport).fontSize;
  const demoH2SizePx = demoRoleTuple("h2", viewport).fontSize;
  const pageBody1SizePx = roleTuple("body-1", viewport).fontSize;
  const demoBody1SizePx = DEMO_TYPE_ROLE_SPECS["body-1"].sizePx;

  return page.evaluate(
    ({
      allowed,
      demoAllowed,
      pageH2Size,
      demoH2Size,
      pageBody1Size,
      demoBody1Size,
      demoMeasurePx,
      emphasisSelector,
      emphasisWeight,
      reasons,
      sizeTolerance,
      lineTolerance,
      trackingTolerance,
      measurePx,
      viewportName,
    }) => {
      const found: string[] = [];
      const allowedReasons = new Set<string>(reasons);

      const parsePx = (value: string) => {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : Number.NaN;
      };

      const computedCache = new Map<Element, CSSStyleDeclaration>();
      const computed = (el: Element) => {
        const cached = computedCache.get(el);
        if (cached) return cached;
        const style = getComputedStyle(el);
        computedCache.set(el, style);
        return style;
      };

      const isVisible = (el: Element) => {
        const style = computed(el);
        if (style.display === "none" || style.visibility === "hidden") return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 || rect.height > 0;
      };

      const exemptionPlacementIsValid = (el: Element, reason: string) => {
        const demo = el.closest("[data-demo-id]");
        if (!demo?.contains(el)) return false;
        if (reason === "before-demo") {
          const beforePanel = el.closest("[data-demo-panel='before']");
          return demo.getAttribute("data-demo-state") === "before" || Boolean(beforePanel);
        }
        if (reason === "dynamic-type-demo") {
          return demo.getAttribute("data-demo-id") === "dynamic-type";
        }
        if (reason === "hierarchy-demo") {
          return demo.getAttribute("data-demo-id") === "plan-card";
        }
        if (reason === "typography-demo") {
          return demo.getAttribute("data-demo-id") === "recipe-article";
        }
        return false;
      };

      const exemptRoot = (el: Element | null): Element | null => {
        let current: Element | null = el;
        while (current) {
          if (current.hasAttribute("data-typography-exempt")) return current;
          current = current.parentElement;
        }
        return null;
      };

      const describe = (el: Element) => {
        const id = el.id ? `#${el.id}` : "";
        const cls = el.classList.length ? `.${Array.from(el.classList).slice(0, 3).join(".")}` : "";
        return `${el.tagName.toLowerCase()}${id}${cls}`;
      };

      const hasDirectText = (el: Element) => {
        if (el instanceof SVGTextElement) return Boolean(el.textContent?.trim());
        for (const node of Array.from(el.childNodes)) {
          if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true;
        }
        return false;
      };

      const isFormControl = (el: Element) =>
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLSelectElement;

      const letterSpacingPx = (style: CSSStyleDeclaration) => {
        if (style.letterSpacing === "normal") return 0;
        return parsePx(style.letterSpacing);
      };

      const matchesMetrics = (
        size: number,
        lineHeight: number,
        tracking: number,
        tuple: (typeof allowed)[number],
      ) =>
        Math.abs(size - tuple.fontSize) <= sizeTolerance &&
        Math.abs(lineHeight - tuple.lineHeight) <= lineTolerance &&
        Math.abs(tracking - tuple.letterSpacingPx) <= trackingTolerance;

      const matchesTuple = (
        el: Element,
        size: number,
        lineHeight: number,
        weight: number,
        tracking: number,
      ) => {
        const inDemo = Boolean(el.closest("[data-demo-id]"));
        const pool = inDemo ? demoAllowed : allowed;
        const h2Target = inDemo ? demoH2Size : pageH2Size;
        if (
          pool.some(
            (tuple) =>
              tuple.fontWeight === weight && matchesMetrics(size, lineHeight, tracking, tuple),
          )
        ) {
          return true;
        }
        if (
          el.matches(emphasisSelector) &&
          weight === emphasisWeight &&
          pool.some((tuple) => matchesMetrics(size, lineHeight, tracking, tuple))
        ) {
          return true;
        }
        const h2 = pool.find((tuple) => Math.abs(tuple.fontSize - h2Target) <= sizeTolerance);
        return Boolean(
          h2 &&
            el.matches("h2") &&
            weight === 700 &&
            matchesMetrics(size, lineHeight, tracking, h2),
        );
      };

      for (const node of Array.from(document.querySelectorAll("[data-typography-exempt]"))) {
        const reason = node.getAttribute("data-typography-exempt") ?? "";
        if (!allowedReasons.has(reason)) {
          found.push(`${describe(node)} has invalid data-typography-exempt=${reason}`);
          continue;
        }
        if (!exemptionPlacementIsValid(node, reason)) {
          found.push(
            `${describe(node)} has data-typography-exempt=${reason} outside its allowed demo`,
          );
        }
      }

      const elements = Array.from(document.body.querySelectorAll("*"));
      for (const el of elements) {
        if (!isVisible(el)) continue;
        if (!hasDirectText(el) && !isFormControl(el)) continue;
        const exempt = exemptRoot(el);
        if (exempt) {
          const reason = exempt.getAttribute("data-typography-exempt") ?? "";
          if (allowedReasons.has(reason) && exemptionPlacementIsValid(exempt, reason)) continue;
        }

        const style = computed(el);
        const size = parsePx(style.fontSize);
        const lineHeight = style.lineHeight === "normal" ? Number.NaN : parsePx(style.lineHeight);
        const weight = Number.parseInt(style.fontWeight, 10);
        const tracking = letterSpacingPx(style);
        if (!matchesTuple(el, size, lineHeight, weight, tracking)) {
          found.push(
            `${describe(el)} type ${style.fontSize}/${style.lineHeight}/${style.fontWeight}/${style.letterSpacing} is outside the 4 compact roles`,
          );
        }
      }

      if (viewportName === "desktop") {
        const prose = Array.from(
          document.querySelectorAll(
            "main p, main li, main dd, p[data-salience='secondary'], li[data-salience='secondary'], dd[data-salience='secondary']",
          ),
        );
        for (const el of prose) {
          if (!isVisible(el)) continue;
          const exempt = exemptRoot(el);
          if (exempt) {
            const reason = exempt.getAttribute("data-typography-exempt") ?? "";
            if (allowedReasons.has(reason) && exemptionPlacementIsValid(exempt, reason)) continue;
          }
          const inDemo = Boolean(el.closest("[data-demo-id]"));
          const expectedBodySize = inDemo ? demoBody1Size : pageBody1Size;
          const expectedMeasure = inDemo ? demoMeasurePx : measurePx;
          const style = computed(el);
          if (Math.abs(parsePx(style.fontSize) - expectedBodySize) > sizeTolerance) continue;
          const maxWidth =
            style.maxWidth === "none" ? Number.POSITIVE_INFINITY : parsePx(style.maxWidth);
          const width = el.getBoundingClientRect().width;
          if (
            maxWidth > expectedMeasure + sizeTolerance ||
            width > expectedMeasure + sizeTolerance
          ) {
            found.push(
              `${describe(el)} body-1 measure ${width.toFixed(1)}px / max-width ${style.maxWidth} exceeds ${expectedMeasure}px`,
            );
          }
        }
      }

      return found;
    },
    {
      allowed: tuples,
      demoAllowed: demoTuples,
      pageH2Size: pageH2SizePx,
      demoH2Size: demoH2SizePx,
      pageBody1Size: pageBody1SizePx,
      demoBody1Size: demoBody1SizePx,
      demoMeasurePx: DEMO_MEASURE_BODY_PX,
      emphasisSelector: TYPE_EMPHASIS_SELECTOR,
      emphasisWeight: TYPE_EMPHASIS_WEIGHT,
      reasons: [...TYPOGRAPHY_EXEMPT_REASONS],
      sizeTolerance: SIZE_TOLERANCE,
      lineTolerance: LINE_TOLERANCE,
      trackingTolerance: TRACKING_TOLERANCE,
      measurePx: MEASURE_BODY_PX,
      viewportName: viewport,
    },
  );
}

export async function assertTypographyRoles(
  page: Page,
  viewport: "desktop" | "mobile",
): Promise<void> {
  const issues = await collectTypographyIssues(page, viewport);
  expect(issues, issues.join("\n")).toEqual([]);
}

export async function assertDemoTypographyBehavior(page: Page): Promise<void> {
  await page.goto("./themes/17-accessibility/", { waitUntil: "domcontentloaded" });
  const typeDemo = page.locator('[data-demo-id="dynamic-type"]');
  await waitForIslandHydration(typeDemo);
  await typeDemo.getByRole("tab", { name: /After/ }).click();
  const sizes: number[] = [];
  for (const label of ["標準 100%", "大 135%", "特大 175%"]) {
    await typeDemo.getByRole("tab", { name: label }).click();
    const size = await typeDemo
      .locator("[data-typography-exempt='dynamic-type-demo'] span")
      .first()
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize));
    sizes.push(size);
  }
  expect(sizes[0]).toBeLessThan(sizes[1] ?? 0);
  expect(sizes[1]).toBeLessThan(sizes[2] ?? 0);

  await page.goto("./themes/01-visual-hierarchy/", { waitUntil: "domcontentloaded" });
  const plan = page.locator('[data-demo-id="plan-card"]');
  await waitForIslandHydration(plan);
  await plan.getByRole("tab", { name: /After/ }).click();
  const price = plan.locator("[data-demo-panel='after'] p").nth(1);

  const measure = async () =>
    price.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        size: Number.parseFloat(style.fontSize),
        weight: Number.parseInt(style.fontWeight, 10),
      };
    });

  const sizeToggle = plan.getByRole("checkbox", { name: /サイズ差/ });
  const weightToggle = plan.getByRole("checkbox", { name: /ウェイト差/ });

  if (!(await sizeToggle.isChecked())) await sizeToggle.check();
  if (!(await weightToggle.isChecked())) await weightToggle.check();
  const sizeOnWeightOn = await measure();
  await weightToggle.uncheck();
  const sizeOnWeightOff = await measure();
  expect(sizeOnWeightOff.size).toBe(sizeOnWeightOn.size);
  expect(sizeOnWeightOff.weight).not.toBe(sizeOnWeightOn.weight);

  await sizeToggle.uncheck();
  await weightToggle.check();
  const sizeOffWeightOn = await measure();
  await weightToggle.uncheck();
  const sizeOffWeightOff = await measure();
  expect(sizeOffWeightOff.size).toBe(sizeOffWeightOn.size);
  expect(sizeOffWeightOff.weight).not.toBe(sizeOffWeightOn.weight);
}
