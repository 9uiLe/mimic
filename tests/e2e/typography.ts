import { expect, type Page } from "@playwright/test";
import { MEASURE_BODY_PX, TYPE_ROLE_SPECS, TYPE_ROLES } from "../../tools/typography";

const SIZE_TOLERANCE = 0.6;
const LINE_TOLERANCE = 0.8;

export async function assertTypographyRoles(
  page: Page,
  viewport: "desktop" | "mobile",
): Promise<void> {
  const tuples = TYPE_ROLES.map((role) => {
    const spec = TYPE_ROLE_SPECS[role];
    return {
      fontSize: spec.sizePx,
      lineHeight: spec.sizePx * spec.leading,
      fontWeight: spec.weight,
    };
  });

  const issues = await page.evaluate(
    ({ allowed, sizeTolerance, lineTolerance, measurePx, viewportName }) => {
      const found: string[] = [];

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

      const exemptionIsValid = (el: Element) => {
        const demo = el.closest("[data-demo-id]");
        const beforePanel = el.closest("[data-demo-panel='before']");
        return Boolean(
          demo?.contains(el) &&
            (demo.getAttribute("data-demo-state") === "before" || Boolean(beforePanel)),
        );
      };

      const exemptRoot = (el: Element | null): Element | null => {
        let current: Element | null = el;
        while (current) {
          const typography = current.getAttribute("data-typography-exempt");
          const spacing = current.getAttribute("data-spacing-exempt");
          if (typography === "before-demo" || spacing === "before-demo") return current;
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

      const matchesTuple = (size: number, lineHeight: number, weight: number) =>
        allowed.some(
          (tuple) =>
            Math.abs(size - tuple.fontSize) <= sizeTolerance &&
            Math.abs(lineHeight - tuple.lineHeight) <= lineTolerance &&
            weight === tuple.fontWeight,
        );

      for (const node of Array.from(
        document.querySelectorAll("[data-typography-exempt], [data-spacing-exempt]"),
      )) {
        const typography = node.getAttribute("data-typography-exempt");
        const spacing = node.getAttribute("data-spacing-exempt");
        if (typography && typography !== "before-demo") {
          found.push(`${describe(node)} has data-typography-exempt=${typography}`);
        }
        if (
          (typography === "before-demo" || spacing === "before-demo") &&
          !exemptionIsValid(node) &&
          typography === "before-demo"
        ) {
          found.push(
            `${describe(node)} has data-typography-exempt=before-demo outside a Before demo`,
          );
        }
      }

      const elements = Array.from(document.body.querySelectorAll("*"));
      for (const el of elements) {
        if (!isVisible(el) || !hasDirectText(el)) continue;
        const exempt = exemptRoot(el);
        if (exempt && exemptionIsValid(exempt)) continue;

        const style = computed(el);
        const size = parsePx(style.fontSize);
        const lineHeight = style.lineHeight === "normal" ? Number.NaN : parsePx(style.lineHeight);
        const weight = Number.parseInt(style.fontWeight, 10);
        if (!matchesTuple(size, lineHeight, weight)) {
          found.push(
            `${describe(el)} type ${style.fontSize}/${style.lineHeight}/${style.fontWeight} is outside the 4 compact roles`,
          );
        }
      }

      if (viewportName === "desktop") {
        const prose = Array.from(
          document.querySelectorAll(
            "p[data-salience='secondary'], li[data-salience='secondary'], dd[data-salience='secondary']",
          ),
        );
        for (const el of prose) {
          if (!isVisible(el)) continue;
          const exempt = exemptRoot(el);
          if (exempt && exemptionIsValid(exempt)) continue;
          const style = computed(el);
          const maxWidth =
            style.maxWidth === "none" ? Number.POSITIVE_INFINITY : parsePx(style.maxWidth);
          const width = el.getBoundingClientRect().width;
          if (maxWidth > measurePx + sizeTolerance || width > measurePx + sizeTolerance) {
            found.push(
              `${describe(el)} body-1 measure ${width.toFixed(1)}px / max-width ${style.maxWidth} exceeds ${measurePx}px`,
            );
          }
        }
      }

      return found;
    },
    {
      allowed: tuples,
      sizeTolerance: SIZE_TOLERANCE,
      lineTolerance: LINE_TOLERANCE,
      measurePx: MEASURE_BODY_PX,
      viewportName: viewport,
    },
  );

  expect(issues, issues.join("\n")).toEqual([]);
}
