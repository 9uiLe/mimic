import { expect, type Page } from "@playwright/test";
import { COMPONENTS, type ComponentContract } from "../../schema/components";
import { INSET_PX } from "../../schema/crap";

const TOLERANCE = 0.75;

export async function collectComponentContractViolations(page: Page): Promise<string[]> {
  return page.evaluate(
    ({ contracts, insetPx, tolerance }) => {
      const parsePx = (value: string) => {
        const n = Number.parseFloat(value);
        return Number.isFinite(n) ? n : 0;
      };
      const eq = (actual: number, expected: number) => Math.abs(actual - expected) <= tolerance;
      const isVisible = (el: Element) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return false;
        const s = getComputedStyle(el);
        return s.display !== "none" && s.visibility !== "hidden";
      };
      const describe = (el: Element) => {
        const id = el.id ? `#${el.id}` : "";
        const comp = el.getAttribute("data-component");
        const region = el.getAttribute("data-region");
        const cls = el.classList.length ? `.${Array.from(el.classList).slice(0, 2).join(".")}` : "";
        return `${el.tagName.toLowerCase()}${id}${cls}${comp ? `[${comp}]` : ""}${region ? `(region=${region})` : ""}`;
      };

      const checkRolePadding = (el: Element, role: string, vw: number): string | null => {
        const s = getComputedStyle(el);
        const top = parsePx(s.paddingTop);
        const right = parsePx(s.paddingRight);
        const bottom = parsePx(s.paddingBottom);
        const left = parsePx(s.paddingLeft);

        if (role === "none") {
          if (!eq(top, 0) || !eq(right, 0) || !eq(bottom, 0) || !eq(left, 0)) {
            return `expected padding 0, got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role in insetPx) {
          const p = insetPx[role as keyof typeof insetPx];
          if (!eq(top, p) || !eq(right, p) || !eq(bottom, p) || !eq(left, p)) {
            return `expected uniform ${p}px (${role}), got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role === "page-gutter") {
          if (!eq(left, 16) || !eq(right, 16)) {
            return `expected inline padding 16px (page-gutter), got ${left}/${right}`;
          }
          return null;
        }
        if (role === "sticky-block") {
          if (!eq(top, 8) || !eq(bottom, 8) || !eq(left, 0) || !eq(right, 0)) {
            return `expected block 8px / inline 0 (sticky-block), got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role === "scroll-end") {
          const expectedEnd = vw <= 640 ? 32 : 0;
          if (!eq(top, 0) || !eq(bottom, 0) || !eq(left, 0) || !eq(right, expectedEnd)) {
            return `expected scroll-end right=${expectedEnd}px (vw=${vw}), got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role === "marker-gutter") {
          const expectedStart = el.classList.contains("lane-list") ? 16 : 24;
          if (!eq(top, 0) || !eq(bottom, 0) || !eq(right, 0) || !eq(left, expectedStart)) {
            return `expected marker-gutter left=${expectedStart}px, got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role === "rail") {
          if (vw >= 1024) {
            if (!eq(left, 16) || !eq(top, 16) || !eq(bottom, 16) || !eq(right, 0)) {
              return `expected rail 16/0/16/16 at vw=${vw}, got ${top}/${right}/${bottom}/${left}`;
            }
          }
          return null;
        }
        if (role === "8/16") {
          if (!eq(top, 8) || !eq(bottom, 8) || !eq(left, 16) || !eq(right, 16)) {
            return `expected 8/16 padding, got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role === "0/16") {
          if (!eq(top, 0) || !eq(bottom, 0) || !eq(left, 16) || !eq(right, 16)) {
            return `expected 0/16 padding, got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role === "0/8") {
          // TapLink: right=8, left=8 (or 0 on first-child / 3n+1 in ref-index-links)
          const leftOk = eq(left, 8) || eq(left, 0);
          if (!eq(top, 0) || !eq(bottom, 0) || !eq(right, 8) || !leftOk) {
            return `expected 0/8 (or 0/8/0/0 start-aligned) padding, got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        if (role === "4/8") {
          if (!eq(top, 4) || !eq(bottom, 4) || !eq(left, 8) || !eq(right, 8)) {
            return `expected 4/8 padding, got ${top}/${right}/${bottom}/${left}`;
          }
          return null;
        }
        return null;
      };

      const issues: string[] = [];
      const vw = window.innerWidth;

      // 1. Verify all [data-component] elements outside [data-demo-id]
      for (const el of Array.from(document.querySelectorAll("[data-component]"))) {
        if (el.closest("[data-demo-id]")) continue;
        if (!isVisible(el)) continue;

        const name = el.getAttribute("data-component") ?? "";
        const kind = el.getAttribute("data-kind") ?? "";
        const contract = contracts[name];
        if (!contract) {
          issues.push(`${describe(el)} has unregistered data-component="${name}"`);
          continue;
        }
        if (contract.kind !== kind) {
          issues.push(`${describe(el)} has data-kind="${kind}", expected "${contract.kind}"`);
        }

        if (contract.inset.on === "none") {
          const err = checkRolePadding(el, "none", vw);
          if (err) issues.push(`${describe(el)} (${kind}): ${err}`);
        } else if (contract.inset.on === "root") {
          const err = checkRolePadding(el, contract.inset.role, vw);
          if (err) issues.push(`${describe(el)} (${kind}): ${err}`);
        } else if (contract.inset.on === "regions") {
          const rootErr = checkRolePadding(el, "none", vw);
          if (rootErr) issues.push(`${describe(el)} root: ${rootErr}`);

          const regionEls = Array.from(el.querySelectorAll("[data-region]")).filter(
            (r) => !r.closest("[data-demo-id]") && r.closest("[data-component]") === el,
          );
          for (const r of regionEls) {
            if (!isVisible(r)) continue;
            const regionName = r.getAttribute("data-region") ?? "";
            const expectedRole = contract.inset.regions[regionName];
            if (!expectedRole) {
              issues.push(`${describe(r)} has undeclared region "${regionName}" on ${name}`);
              continue;
            }
            const err = checkRolePadding(r, expectedRole, vw);
            if (err) issues.push(`${describe(r)}: ${err}`);
          }
        }
      }

      // 2. One-sided border box check (exempting declared Inset components and Surface regions)
      const SKIP_TAGS = new Set([
        "TABLE",
        "THEAD",
        "TBODY",
        "TR",
        "TH",
        "TD",
        "HR",
        "A",
        "SPAN",
        "CODE",
      ]);
      for (const el of Array.from(document.body.querySelectorAll("*"))) {
        if (el.closest("[data-demo-id]")) continue;
        if (!isVisible(el)) continue;
        if (SKIP_TAGS.has(el.tagName)) continue;
        if (el.getAttribute("data-kind") === "inset") continue;
        if (el.hasAttribute("data-region")) continue;

        const s = getComputedStyle(el);
        const borderSides = [
          parsePx(s.borderTopWidth) > 0 && s.borderTopStyle !== "none",
          parsePx(s.borderRightWidth) > 0 && s.borderRightStyle !== "none",
          parsePx(s.borderBottomWidth) > 0 && s.borderBottomStyle !== "none",
          parsePx(s.borderLeftWidth) > 0 && s.borderLeftStyle !== "none",
        ].filter(Boolean).length;

        if (borderSides === 1) {
          const maxPad = Math.max(
            parsePx(s.paddingTop),
            parsePx(s.paddingRight),
            parsePx(s.paddingBottom),
            parsePx(s.paddingLeft),
          );
          if (maxPad > tolerance) {
            issues.push(
              `${describe(el)} has a one-sided border with padding (${s.paddingTop}/${s.paddingRight}/${s.paddingBottom}/${s.paddingLeft}); replace with Layout.Divider or declare as Inset`,
            );
          }
        }
      }

      return issues;
    },
    {
      contracts: COMPONENTS as Record<string, ComponentContract>,
      insetPx: INSET_PX,
      tolerance: TOLERANCE,
    },
  );
}

export async function assertComponentContracts(page: Page): Promise<void> {
  const issues = await collectComponentContractViolations(page);
  expect(issues, issues.join("\n")).toEqual([]);
}
