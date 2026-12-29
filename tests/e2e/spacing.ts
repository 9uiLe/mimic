import { expect, type Page } from "@playwright/test";
import { COUPLING_PX, INSET_PX } from "../../schema/crap";
import { ALLOWED_SPACING_PX } from "../../schema/tokens";

const ALLOWED = [0, ...ALLOWED_SPACING_PX];
const ALLOWED_INSET = [4, 8, 16, 24, 32];
const TOLERANCE = 0.5;

export async function assertSpacingScale(page: Page): Promise<void> {
  const issues = await collectSpacingIssues(page);
  expect(issues, issues.join("\n")).toEqual([]);
}

export async function collectSpacingIssues(page: Page): Promise<string[]> {
  return page.evaluate(
    ({ allowed, allowedInset, insetPx, couplingPx, tolerance }) => {
      const previewFrameSelector =
        "[data-preview-frame], .preview-frame, .preview-card, .plan-card, .phone-frame, .activity-list, .a11y-panel, .uxwriting-panel, .dark-elevation-stage, .chart-preview, .search-preview, .kb-focus-stage, .kb-undo-stage, .gov-stage, .card-demo-stage, .optical-align-stage, .nested-radius-stage, .layered-shadow-stage, .icon-nav-stage, .imagery-media-stage, .ia-ooui-stage, .btn-save-stage, .field-demo-panel, .sel-demo-panel, .phone-map";
      const isPreviewFrame = (el: Element) => el.matches(previewFrameSelector);
      const isAllowedPx = (value: number) => {
        if (!Number.isFinite(value)) return true;
        return allowed.some((step) => Math.abs(value - step) <= tolerance);
      };

      const parsePx = (value: string) => {
        if (!value || value === "normal" || value === "auto") return 0;
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : 0;
      };

      const styleCache = new Map<Element, CSSStyleDeclaration>();
      const computed = (el: Element) => {
        const cached = styleCache.get(el);
        if (cached) return cached;
        const style = getComputedStyle(el);
        styleCache.set(el, style);
        return style;
      };

      const rectCache = new Map<Element, DOMRect>();
      const rectOf = (el: Element) => {
        const cached = rectCache.get(el);
        if (cached) return cached;
        const rect = el.getBoundingClientRect();
        rectCache.set(el, rect);
        return rect;
      };

      const isVisible = (el: Element) => {
        const style = computed(el);
        if (style.display === "none" || style.visibility === "hidden") return false;
        const rect = rectOf(el);
        return rect.width > 0 || rect.height > 0;
      };

      const exemptRoot = (el: Element | null): Element | null => {
        let current: Element | null = el;
        while (current) {
          const exempt = current.getAttribute("data-spacing-exempt");
          if (exempt === "before-demo") return current;
          if (
            exempt === "preview-demo" &&
            current.closest("[data-demo-id]")?.getAttribute("data-demo-id") === "nested-radius"
          ) {
            return current;
          }
          current = current.parentElement;
        }
        return null;
      };

      const exemptionIsValid = (el: Element) => {
        const demo = el.closest("[data-demo-id]");
        const beforePanel = el.closest("[data-demo-panel='before']");
        const preview = el.closest("[data-spacing-exempt='preview-demo']");
        return Boolean(
          (demo?.contains(el) &&
            (demo.getAttribute("data-demo-state") === "before" || Boolean(beforePanel))) ||
            (preview && demo?.getAttribute("data-demo-id") === "nested-radius"),
        );
      };

      type AutoMarginRule = {
        selector: string;
        left: boolean;
        right: boolean;
      };

      const hasAuto = (value: string) => value === "auto" || /\bauto\b/.test(value);

      const autoMarginRules: AutoMarginRule[] = [];
      const collectAutoMarginRules = (rules: CSSRuleList) => {
        for (const rule of Array.from(rules)) {
          if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) {
            collectAutoMarginRules(rule.cssRules);
            continue;
          }
          if (!(rule instanceof CSSStyleRule)) continue;
          const style = rule.style;
          const left = [
            style.margin,
            style.marginInline,
            style.marginLeft,
            style.marginInlineStart,
          ].some(hasAuto);
          const right = [
            style.margin,
            style.marginInline,
            style.marginRight,
            style.marginInlineEnd,
          ].some(hasAuto);
          if (left || right) {
            autoMarginRules.push({ selector: rule.selectorText, left, right });
          }
        }
      };

      for (const sheet of Array.from(document.styleSheets)) {
        try {
          collectAutoMarginRules(sheet.cssRules);
        } catch {}
      }

      const declaredAutoLeft = new WeakMap<Element, boolean>();
      const declaredAutoRight = new WeakMap<Element, boolean>();
      const declaredAuto = (el: Element, side: "left" | "right") => {
        const cache = side === "left" ? declaredAutoLeft : declaredAutoRight;
        const cached = cache.get(el);
        if (cached !== undefined) return cached;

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
        let result = false;
        if (inlineValues.some((value) => value === "auto")) result = true;
        else if (/\bauto\b/.test(inline.margin) || inline.marginInline === "auto") result = true;
        else {
          for (const rule of autoMarginRules) {
            if (side === "left" ? !rule.left : !rule.right) continue;
            try {
              if (el.matches(rule.selector)) {
                result = true;
                break;
              }
            } catch {
              // Invalid selectors are ignored, matching the previous scanner.
            }
          }
        }

        cache.set(el, result);
        return result;
      };

      const describe = (el: Element) => {
        const id = el.id ? `#${el.id}` : "";
        const cls = el.classList.length ? `.${Array.from(el.classList).slice(0, 3).join(".")}` : "";
        return `${el.tagName.toLowerCase()}${id}${cls}`;
      };

      const found: string[] = [];

      for (const el of Array.from(document.querySelectorAll("[data-inset]"))) {
        const exempt = exemptRoot(el);
        if (exempt && exemptionIsValid(exempt)) continue;
        const level = el.getAttribute("data-inset") ?? "";
        const expected = (insetPx as Record<string, number | undefined>)[level];
        if (expected === undefined) {
          found.push(`${describe(el)} has invalid data-inset=${level}`);
          continue;
        }
        const style = computed(el);
        const sides = [
          style.paddingTop,
          style.paddingRight,
          style.paddingBottom,
          style.paddingLeft,
        ];
        const inDemo = Boolean(el.closest("[data-demo-id]"));
        for (const raw of sides) {
          const px = parsePx(raw);
          if (px > 32 + tolerance) {
            found.push(
              `${describe(el)} data-inset=${level} padding=${raw} exceeds the 32px inset max`,
            );
            continue;
          }
          const onInsetScale =
            px === 0 ||
            allowedInset.some((step) => Math.abs(px - step) <= tolerance) ||
            (Math.abs(px - 20) <= tolerance && isPreviewFrame(el));
          if (!onInsetScale) {
            found.push(
              `${describe(el)} data-inset=${level} padding=${raw} is outside inset scale {4,8,16,24,32}px`,
            );
            continue;
          }
          if (!inDemo && Math.abs(px - expected) > tolerance) {
            found.push(
              `${describe(el)} data-inset=${level} padding=${raw} does not match ${expected}px`,
            );
          }
        }
      }

      for (const node of Array.from(document.querySelectorAll("[data-spacing-exempt]"))) {
        const value = node.getAttribute("data-spacing-exempt");
        const previewOk =
          value === "preview-demo" &&
          node.closest("[data-demo-id]")?.getAttribute("data-demo-id") === "nested-radius";
        if ((value !== "before-demo" || !exemptionIsValid(node)) && !previewOk) {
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

        const style = computed(el);
        const sides: Array<[string, string]> = [
          ["padding-top", style.paddingTop],
          ["padding-right", style.paddingRight],
          ["padding-bottom", style.paddingBottom],
          ["padding-left", style.paddingLeft],
          ["margin-top", style.marginTop],
          ["margin-bottom", style.marginBottom],
          ["margin-left", style.marginLeft],
          ["margin-right", style.marginRight],
          ["row-gap", style.rowGap],
          ["column-gap", style.columnGap],
        ];

        for (const [prop, raw] of sides) {
          const px = parsePx(raw);
          if (isAllowedPx(px)) continue;
          if (Math.abs(px - 20) <= tolerance && prop.startsWith("padding") && isPreviewFrame(el)) {
            continue;
          }
          if (
            (prop === "margin-left" && declaredAuto(el, "left")) ||
            (prop === "margin-right" && declaredAuto(el, "right"))
          ) {
            continue;
          }
          found.push(`${describe(el)} ${prop}=${raw} is outside {0,4,8,16,24,32}px`);
        }
      }

      const inFlowChildren = (parent: Element) =>
        Array.from(parent.children).filter((child) => {
          if (!isVisible(child)) return false;
          const style = computed(child);
          if (style.position === "absolute" || style.position === "fixed") return false;
          if (style.display === "inline" || style.display === "contents") return false;
          return true;
        });

      const parents = [document.body, ...Array.from(document.body.querySelectorAll("*"))];
      for (const parent of parents) {
        if (!isVisible(parent)) continue;
        const exempt = exemptRoot(parent);
        if (exempt && exemptionIsValid(exempt)) continue;
        const parentStyle = computed(parent);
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
          const a = rectOf(current);
          const b = rectOf(next);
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

      const hasVisibleBorder = (el: Element) => {
        const style = computed(el);
        const sides: Array<[string, string]> = [
          [style.borderTopWidth, style.borderTopStyle],
          [style.borderRightWidth, style.borderRightStyle],
          [style.borderBottomWidth, style.borderBottomStyle],
          [style.borderLeftWidth, style.borderLeftStyle],
        ];
        return sides.some(([width, borderStyle]) => {
          if (borderStyle === "none" || borderStyle === "hidden") return false;
          return parsePx(width) > tolerance;
        });
      };

      const hasVisibleBackground = (el: Element) => {
        const bg = computed(el).backgroundColor;
        if (!bg || bg === "transparent" || bg === "rgba(0, 0, 0, 0)") return false;
        const m = bg.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/);
        if (m && Number.parseFloat(m[1] ?? "0") <= 0) return false;
        return true;
      };

      const isAllowedUnborderedPadding = (el: Element, style: CSSStyleDeclaration) => {
        const pt = parsePx(style.paddingTop);
        const pr = parsePx(style.paddingRight);
        const pb = parsePx(style.paddingBottom);
        const pl = parsePx(style.paddingLeft);

        // Inline interactive links without data-inset keep tap-target padding.
        if (el.tagName === "A" && !el.hasAttribute("data-inset")) return true;

        // Page outer shell (.wrap covers header.site-header.wrap and main.wrap).
        if (el.classList.contains("wrap")) return true;

        // Lists may carry only inline-start marker indentation (paddingLeft in LTR).
        if (el.tagName === "UL" || el.tagName === "OL") {
          return pt <= tolerance && pr <= tolerance && pb <= tolerance;
        }

        // Mobile horizontal scroll strips may carry only inline-end fade room (paddingRight in LTR).
        if (style.overflowX === "auto" || style.overflowX === "scroll") {
          return pt <= tolerance && pb <= tolerance && pl <= tolerance;
        }

        return false;
      };

      // Rule 2 (outside demos): padding only on bordered/backgrounded boxes or regions directly inside them
      // (excluding html/body as parent boxes).
      for (const el of elements) {
        if (!isVisible(el)) continue;
        if (el.closest("[data-demo-id]")) continue;
        const exempt = exemptRoot(el);
        if (exempt && exemptionIsValid(exempt)) continue;

        const style = computed(el);
        const hasPad =
          parsePx(style.paddingTop) > tolerance ||
          parsePx(style.paddingRight) > tolerance ||
          parsePx(style.paddingBottom) > tolerance ||
          parsePx(style.paddingLeft) > tolerance;
        if (!hasPad) continue;
        if (isAllowedUnborderedPadding(el, style)) continue;

        const selfBox = hasVisibleBorder(el) || hasVisibleBackground(el);
        const parent = el.parentElement;
        const parentIsDocumentRoot =
          !parent || parent === document.body || parent === document.documentElement;
        const parentBox =
          !parentIsDocumentRoot && (hasVisibleBorder(parent) || hasVisibleBackground(parent));
        if (!selfBox && !parentBox) {
          found.push(
            `Rule 2: ${describe(el)} has padding (${style.paddingTop} ${style.paddingRight} ${style.paddingBottom} ${style.paddingLeft}) without border/background or bordered/backgrounded parent`,
          );
        }
      }

      // Rule 1 & 4 (outside demos): declared gap matches data-coupling role, and sibling border-box distance matches declared gap.
      for (const parent of Array.from(document.querySelectorAll("[data-coupling]"))) {
        if (!isVisible(parent)) continue;
        if (parent.closest("[data-demo-id]")) continue;
        const exempt = exemptRoot(parent);
        if (exempt && exemptionIsValid(exempt)) continue;
        const parentStyle = computed(parent);

        const level = parent.getAttribute("data-coupling") ?? "";
        const expected = (couplingPx as Record<string, number | undefined>)[level];
        if (expected === undefined) continue;

        const isRow =
          parentStyle.display.includes("flex") && parentStyle.flexDirection.startsWith("row");
        const isGrid = parentStyle.display.includes("grid");
        const declaredRow = parsePx(parentStyle.rowGap);
        const declaredCol = parsePx(parentStyle.columnGap);
        const expectedRow = expected;
        const expectedCol = expected;

        if (isGrid) {
          if (
            Math.abs(declaredRow - expectedRow) > tolerance ||
            Math.abs(declaredCol - expectedCol) > tolerance
          ) {
            found.push(
              `Rule 4: ${describe(parent)} data-coupling=${level} expects row=${expectedRow}px col=${expectedCol}px gap, got row=${declaredRow}px col=${declaredCol}px`,
            );
          }
        } else if (isRow) {
          if (Math.abs(declaredCol - expected) > tolerance) {
            found.push(
              `Rule 4: ${describe(parent)} data-coupling=${level} expects ${expected}px column-gap, got ${declaredCol}px`,
            );
          }
        } else if (Math.abs(declaredRow - expected) > tolerance) {
          found.push(
            `Rule 4: ${describe(parent)} data-coupling=${level} expects ${expected}px row-gap, got ${declaredRow}px`,
          );
        }

        const justify = parentStyle.justifyContent;
        if (
          justify === "space-between" ||
          justify === "space-around" ||
          justify === "space-evenly"
        ) {
          continue;
        }

        const children = inFlowChildren(parent);
        if (isGrid) {
          for (let i = 0; i < children.length; i += 1) {
            const current = children[i];
            if (!current) continue;
            const a = rectOf(current);
            let nearestRight: { el: Element; dist: number } | null = null;
            let nearestBelow: { el: Element; dist: number } | null = null;
            for (let j = 0; j < children.length; j += 1) {
              if (i === j) continue;
              const other = children[j];
              if (!other) continue;
              const b = rectOf(other);
              const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (overlapY > 1 && b.left >= a.right - tolerance) {
                const dist = b.left - a.right;
                if (!nearestRight || dist < nearestRight.dist) nearestRight = { el: other, dist };
              }
              if (overlapX > 1 && b.top >= a.bottom - tolerance) {
                const dist = b.top - a.bottom;
                if (!nearestBelow || dist < nearestBelow.dist) nearestBelow = { el: other, dist };
              }
            }
            if (nearestRight && Math.abs(nearestRight.dist - declaredCol) > tolerance) {
              found.push(
                `Rule 1: ${describe(parent)} grid column distance ${nearestRight.dist.toFixed(2)}px between ${describe(current)} and ${describe(nearestRight.el)} does not match declared column-gap ${declaredCol}px`,
              );
            }
            if (nearestBelow && Math.abs(nearestBelow.dist - declaredRow) > tolerance) {
              found.push(
                `Rule 1: ${describe(parent)} grid row distance ${nearestBelow.dist.toFixed(2)}px between ${describe(current)} and ${describe(nearestBelow.el)} does not match declared row-gap ${declaredRow}px`,
              );
            }
          }
          continue;
        }

        for (let i = 0; i < children.length - 1; i += 1) {
          const current = children[i];
          const next = children[i + 1];
          if (!current || !next) continue;
          const a = rectOf(current);
          const b = rectOf(next);
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (isRow && overlapY > 1 && b.left >= a.right - tolerance) {
            const dist = b.left - a.right;
            if (Math.abs(dist - declaredCol) > tolerance) {
              found.push(
                `Rule 1: ${describe(parent)} sibling box distance ${dist.toFixed(2)}px between ${describe(current)} and ${describe(next)} does not match declared column-gap ${declaredCol}px`,
              );
            }
          } else if (!isRow && overlapX > 1 && b.top >= a.bottom - tolerance) {
            const dist = b.top - a.bottom;
            if (Math.abs(dist - declaredRow) > tolerance) {
              found.push(
                `Rule 1: ${describe(parent)} sibling box distance ${dist.toFixed(2)}px between ${describe(current)} and ${describe(next)} does not match declared row-gap ${declaredRow}px`,
              );
            }
          }
        }
      }

      for (const demo of Array.from(document.querySelectorAll("[data-demo-id]"))) {
        if (!isVisible(demo)) continue;
        const preview = demo.querySelector(previewFrameSelector);
        const frame = preview ?? demo;
        const demoStyle = computed(demo);
        const frameStyle = computed(frame);
        const frameRect = rectOf(frame);
        const innerBox = {
          left: frameRect.left + parsePx(frameStyle.borderLeftWidth),
          right: frameRect.right - parsePx(frameStyle.borderRightWidth),
          top: frameRect.top + parsePx(frameStyle.borderTopWidth),
          bottom: frameRect.bottom - parsePx(frameStyle.borderBottomWidth),
        };

        if (demo.closest("article.demo")) {
          found.push(`${describe(demo)} still sits inside article.demo`);
        }

        const totalInset = Math.min(
          parsePx(frameStyle.paddingTop) + (frame === demo ? 0 : parsePx(demoStyle.paddingTop)),
          parsePx(frameStyle.paddingRight) + (frame === demo ? 0 : parsePx(demoStyle.paddingRight)),
          parsePx(frameStyle.paddingBottom) +
            (frame === demo ? 0 : parsePx(demoStyle.paddingBottom)),
          parsePx(frameStyle.paddingLeft) + (frame === demo ? 0 : parsePx(demoStyle.paddingLeft)),
        );

        const children = inFlowChildren(frame);
        const flowChildren = inFlowChildren(demo);
        for (const child of children) {
          const rect = rectOf(child);
          const distance = Math.min(
            rect.left - innerBox.left,
            innerBox.right - rect.right,
            rect.top - innerBox.top,
            innerBox.bottom - rect.bottom,
          );
          if (distance + tolerance < 8 && totalInset + tolerance < 16) {
            found.push(
              `${describe(demo)} child ${describe(child)} is ${distance.toFixed(2)}px from the outer demo border`,
            );
          }
        }

        for (let index = 0; index < flowChildren.length - 1; index += 1) {
          const current = flowChildren[index];
          const next = flowChildren[index + 1];
          if (!current || !next) continue;
          const a = rectOf(current);
          const b = rectOf(next);
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapX > 1 && overlapY > 1) {
            found.push(
              `${describe(demo)} children ${describe(current)} and ${describe(next)} overlap`,
            );
            continue;
          }
          let gap: number | null = null;
          if (overlapY > 1 && b.left >= a.right - tolerance) {
            gap = b.left - a.right;
          } else if (overlapX > 1 && b.top >= a.bottom - tolerance) {
            gap = b.top - a.bottom;
          }
          if (gap === null) continue;
          if (gap + tolerance < 8) {
            found.push(
              `${describe(demo)} sibling gap ${gap.toFixed(2)}px between ${describe(current)} and ${describe(next)} is < 8px`,
            );
          }
        }
      }

      return found;
    },
    {
      allowed: ALLOWED,
      allowedInset: ALLOWED_INSET,
      insetPx: INSET_PX,
      couplingPx: COUPLING_PX,
      tolerance: TOLERANCE,
    },
  );
}
