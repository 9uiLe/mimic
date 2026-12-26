import { expect, type Page } from "@playwright/test";

const ALLOWED = [0, 4, 8, 16, 24, 32];
const TOLERANCE = 0.5;

export async function assertSpacingScale(page: Page): Promise<void> {
  const issues = await page.evaluate(
    ({ allowed, tolerance }) => {
      const isAllowedPx = (value: number) => {
        if (!Number.isFinite(value)) return true;
        return allowed.some((step) => Math.abs(value - step) <= tolerance);
      };

      const parsePx = (value: string) => {
        if (!value || value === "normal" || value === "auto") return 0;
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : 0;
      };

      const isVisible = (el: Element) => {
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 || rect.height > 0;
      };

      const exemptRoot = (el: Element | null): Element | null => {
        let current: Element | null = el;
        while (current) {
          if (current.getAttribute("data-spacing-exempt") === "before-demo") return current;
          current = current.parentElement;
        }
        return null;
      };

      const exemptionIsValid = (el: Element) => {
        const demo = el.closest("[data-demo-id]");
        const beforePanel = el.closest("[data-demo-panel='before']");
        return Boolean(
          demo?.contains(el) &&
            (demo.getAttribute("data-demo-state") === "before" || Boolean(beforePanel)),
        );
      };

      const declaredAuto = (el: Element, side: "left" | "right") => {
        const html = el as HTMLElement;
        const inline = html.style;
        const inlineValues = [
          inline.margin,
          inline.marginLeft,
          inline.marginRight,
          inline.marginInline,
          inline.marginInlineStart,
          inline.marginInlineEnd,
          side === "left" ? inline.marginLeft : inline.marginRight,
        ];
        if (inlineValues.some((value) => value === "auto")) return true;
        if (/\bauto\b/.test(inline.margin) || inline.marginInline === "auto") return true;

        const visitRules = (rules: CSSRuleList): boolean => {
          for (const rule of Array.from(rules)) {
            if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) {
              if (visitRules(rule.cssRules)) return true;
              continue;
            }
            if (!(rule instanceof CSSStyleRule)) continue;
            try {
              if (!el.matches(rule.selectorText)) continue;
            } catch {
              continue;
            }
            const style = rule.style;
            const candidates = [
              style.margin,
              style.marginInline,
              side === "left" ? style.marginLeft : style.marginRight,
              side === "left" ? style.marginInlineStart : style.marginInlineEnd,
            ];
            if (candidates.some((value) => value === "auto" || /\bauto\b/.test(value))) {
              return true;
            }
          }
          return false;
        };

        for (const sheet of Array.from(document.styleSheets)) {
          try {
            if (visitRules(sheet.cssRules)) return true;
          } catch {}
        }
        return false;
      };

      const describe = (el: Element) => {
        const id = el.id ? `#${el.id}` : "";
        const cls = el.classList.length ? `.${Array.from(el.classList).slice(0, 3).join(".")}` : "";
        return `${el.tagName.toLowerCase()}${id}${cls}`;
      };

      const found: string[] = [];

      for (const node of Array.from(document.querySelectorAll("[data-spacing-exempt]"))) {
        const value = node.getAttribute("data-spacing-exempt");
        if (value !== "before-demo" || !exemptionIsValid(node)) {
          found.push(
            `${describe(node)} has data-spacing-exempt=${value ?? ""} outside a Before demo`,
          );
        }
      }

      const elements = Array.from(document.body.querySelectorAll("*"));
      for (const el of elements) {
        if (!isVisible(el)) continue;
        const exempt = exemptRoot(el);
        if (exempt && exemptionIsValid(exempt)) continue;

        const style = getComputedStyle(el);
        const sides: Array<[string, string, boolean]> = [
          ["padding-top", style.paddingTop, false],
          ["padding-right", style.paddingRight, false],
          ["padding-bottom", style.paddingBottom, false],
          ["padding-left", style.paddingLeft, false],
          ["margin-top", style.marginTop, false],
          ["margin-bottom", style.marginBottom, false],
          ["margin-left", style.marginLeft, declaredAuto(el, "left")],
          ["margin-right", style.marginRight, declaredAuto(el, "right")],
          ["row-gap", style.rowGap, false],
          ["column-gap", style.columnGap, false],
        ];

        for (const [prop, raw, skip] of sides) {
          if (skip) continue;
          const px = parsePx(raw);
          if (!isAllowedPx(px)) {
            found.push(`${describe(el)} ${prop}=${raw} is outside {0,4,8,16,24,32}px`);
          }
        }
      }

      const inFlowChildren = (parent: Element) =>
        Array.from(parent.children).filter((child) => {
          if (!isVisible(child)) return false;
          const style = getComputedStyle(child);
          if (style.position === "absolute" || style.position === "fixed") return false;
          if (style.display === "inline" || style.display === "contents") return false;
          return true;
        });

      const parents = [document.body, ...Array.from(document.body.querySelectorAll("*"))];
      for (const parent of parents) {
        if (!isVisible(parent)) continue;
        const exempt = exemptRoot(parent);
        if (exempt && exemptionIsValid(exempt)) continue;
        const parentStyle = getComputedStyle(parent);
        const justify = parentStyle.justifyContent;
        if (
          justify === "space-between" ||
          justify === "space-around" ||
          justify === "space-evenly"
        ) {
          continue;
        }

        const children = inFlowChildren(parent);
        for (let i = 0; i < children.length - 1; i += 1) {
          const current = children[i];
          const next = children[i + 1];
          if (!current || !next) continue;
          const a = current.getBoundingClientRect();
          const b = next.getBoundingClientRect();
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          let gap: number | null = null;
          if (overlapY > 1 && b.left >= a.right - tolerance) {
            gap = b.left - a.right;
          } else if (overlapX > 1 && b.top >= a.bottom - tolerance) {
            gap = b.top - a.bottom;
          }
          if (gap === null || gap < -tolerance) continue;
          if (!isAllowedPx(gap)) {
            found.push(
              `${describe(parent)} sibling gap ${gap.toFixed(2)}px between ${describe(current)} and ${describe(next)} is outside {0,4,8,16,24,32}px`,
            );
          }
        }
      }

      return found;
    },
    { allowed: ALLOWED, tolerance: TOLERANCE },
  );

  expect(issues, issues.join("\n")).toEqual([]);
}
