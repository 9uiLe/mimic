import { expect, type Page } from "@playwright/test";

import { COUPLING_PX } from "../../schema/crap";

const DEMO_COUPLING_PX: Record<string, number> = {
  atom: 4,
  pair: 8,
  group: 16,
  cluster: 24,
  section: 32,
};

export async function assertCrapInvariants(
  page: Page,
  viewport: "desktop" | "mobile",
): Promise<void> {
  const issues = await collectCrapIssues(page, viewport, "all");
  expect(issues, issues.join("\n")).toEqual([]);
}

export async function assertCrapContrast(page: Page): Promise<void> {
  const issues = await collectCrapIssues(page, "desktop", "contrast");
  expect(issues, issues.join("\n")).toEqual([]);
}

export async function collectCrapIssues(
  page: Page,
  viewport: "desktop" | "mobile",
  checks: "all" | "contrast" = "all",
): Promise<string[]> {
  const issues = await page.evaluate(
    ({ couplingPx, demoCouplingPx, viewportName, checkMode }) => {
      const found: string[] = [];
      const exempt = (el: Element | null) => Boolean(el?.closest("[data-crap-exempt]"));
      const visible = (el: Element) => {
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      };
      if (checkMode === "contrast") {
        const parseRgb = (value: string): [number, number, number] | null => {
          const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (!match) return null;
          return [Number(match[1]), Number(match[2]), Number(match[3])];
        };
        const channel = (value: number) => {
          const scaled = value / 255;
          return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
        };
        const luminance = (rgb: [number, number, number]) =>
          0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
        const contrast = (a: [number, number, number], b: [number, number, number]) => {
          const lighter = Math.max(luminance(a), luminance(b));
          const darker = Math.min(luminance(a), luminance(b));
          return (lighter + 0.05) / (darker + 0.05);
        };
        const backgroundOf = (el: Element): [number, number, number] => {
          let current: Element | null = el;
          while (current) {
            const rgb = parseRgb(getComputedStyle(current).backgroundColor);
            if (rgb && getComputedStyle(current).backgroundColor !== "rgba(0, 0, 0, 0)") return rgb;
            current = current.parentElement;
          }
          const bodyBg = parseRgb(getComputedStyle(document.body).backgroundColor);
          return bodyBg ?? [255, 255, 255];
        };
        for (const el of Array.from(document.querySelectorAll("[data-salience]"))) {
          if (!visible(el) || exempt(el) || el.closest("[data-demo-id]")) continue;
          const fg = parseRgb(getComputedStyle(el).color);
          if (!fg) continue;
          const ratio = contrast(fg, backgroundOf(el));
          const size = Number.parseFloat(getComputedStyle(el).fontSize);
          const weight = Number.parseInt(getComputedStyle(el).fontWeight, 10);
          const large = size >= 24 || (size >= 18.66 && weight >= 700);
          const min = large ? 3 : 4.5;
          if (ratio + 0.05 < min) {
            found.push(`WCAG contrast ${ratio.toFixed(2)} < ${min} on ${el.tagName.toLowerCase()}`);
          }
        }
        return found;
      }

      const screens = Array.from(document.querySelectorAll("[data-crap-screen]"));
      for (const screen of screens) {
        const focals = Array.from(screen.querySelectorAll("[data-salience='focal']")).filter(
          (el) => visible(el) && !exempt(el) && !el.closest("[data-crap-scope]"),
        );
        if (focals.length > 1) found.push(`screen has ${focals.length} focal elements`);
      }

      for (const scope of Array.from(document.querySelectorAll("[data-crap-scope], section"))) {
        if (!visible(scope) || exempt(scope)) continue;
        const focals = Array.from(scope.querySelectorAll("[data-salience='focal']")).filter(
          (el) => {
            if (!visible(el) || exempt(el)) return false;
            const nested = el.closest("[data-crap-scope]");
            return nested === scope || (!nested && scope.tagName === "SECTION");
          },
        );
        const own = focals.filter((el) => el.closest("[data-crap-scope], section") === scope);
        if (own.length > 1) found.push(`${scope.tagName} scope has ${own.length} focal elements`);
      }

      const isHeading = (el: Element | undefined) => Boolean(el && /^H[1-6]$/.test(el.tagName));

      const groups = Array.from(document.querySelectorAll("[data-coupling]")).filter(
        (el) => visible(el) && !exempt(el),
      );
      for (const group of groups) {
        const inDemo = Boolean(group.closest("[data-demo-id]"));
        const table = inDemo ? demoCouplingPx : couplingPx;
        const outerLevel = group.getAttribute("data-coupling") ?? "";
        const outer = table[outerLevel];
        if (!outer) continue;

        if (inDemo) {
          for (const child of Array.from(group.children)) {
            const innerLevel = child.getAttribute("data-coupling");
            if (!innerLevel) continue;
            const inner = table[innerLevel];
            if (inner && inner >= outer) {
              found.push(`inner ${innerLevel} (${inner}) >= outer ${outerLevel} (${outer})`);
            }
          }
          continue;
        }

        // Rule 5 (outside demos): heading-to-following-content gap is excluded,
        // so only headings themselves are ignored; repeated same-kind siblings after
        // a heading must still satisfy inter-item > intra-item.
        const visChildren = Array.from(group.children).filter((child) => visible(child));
        const sameKindCounts = new Map<string, { level: string; count: number }>();
        for (const child of visChildren) {
          if (isHeading(child)) continue;
          const innerLevel = child.getAttribute("data-coupling");
          if (!innerLevel) continue;
          const primaryClass = child.classList[0] ?? "";
          const archetype = child.getAttribute("data-archetype") ?? "";
          const layout = child.getAttribute("data-layout") ?? "";
          const key = `${child.tagName}|${primaryClass}|${archetype}|${layout}|${innerLevel}`;
          const entry = sameKindCounts.get(key) ?? { level: innerLevel, count: 0 };
          entry.count += 1;
          sameKindCounts.set(key, entry);
        }

        for (const { level: innerLevel, count } of sameKindCounts.values()) {
          if (count < 2) continue;
          const inner = table[innerLevel];
          if (inner && outer <= inner) {
            found.push(
              `Rule 5: inter-item ${outerLevel} (${outer}px) <= intra-item ${innerLevel} (${inner}px)`,
            );
          }
        }
      }

      const spines = Array.from(document.querySelectorAll("[data-axis='reading-spine']"));
      for (const spine of spines) {
        const blocks = Array.from(spine.children).filter((el) => visible(el) && !exempt(el));
        if (blocks.length < 2) continue;
        const lefts = blocks.map((el) => el.getBoundingClientRect().left);
        const base = lefts[0] ?? 0;
        for (const left of lefts) {
          if (Math.abs(left - base) > 1) {
            found.push(`reading-spine left edges differ by ${Math.abs(left - base).toFixed(2)}px`);
            break;
          }
        }
      }

      if (viewportName === "desktop") {
        for (const twin of Array.from(document.querySelectorAll("[data-axis='twin-comparison']"))) {
          if (!visible(twin) || exempt(twin)) continue;
          const panels = Array.from(twin.children).filter((el) => visible(el));
          if (panels.length < 2) continue;
          const tops = panels.map((el) => el.getBoundingClientRect().top);
          const base = tops[0] ?? 0;
          for (const top of tops) {
            if (Math.abs(top - base) > 1) {
              found.push(
                `twin-comparison top edges differ by ${Math.abs(top - base).toFixed(2)}px`,
              );
              break;
            }
          }
        }
      }

      const byParent = new Map<Element, Element[]>();
      for (const node of Array.from(document.querySelectorAll("[data-archetype]"))) {
        if (!visible(node) || exempt(node) || !node.parentElement) continue;
        const list = byParent.get(node.parentElement) ?? [];
        list.push(node);
        byParent.set(node.parentElement, list);
      }
      for (const siblings of byParent.values()) {
        const grouped = new Map<string, string[]>();
        for (const sibling of siblings) {
          const name = sibling.getAttribute("data-archetype") ?? "";
          const slots = Array.from(sibling.querySelectorAll("[data-slot]"))
            .filter((slot) => slot.closest("[data-archetype]") === sibling)
            .map((slot) => slot.getAttribute("data-slot") ?? "");
          const key = `${name}:${slots.join("|")}`;
          const list = grouped.get(name) ?? [];
          list.push(key);
          grouped.set(name, list);
        }
        for (const [name, orders] of grouped) {
          if (new Set(orders).size > 1) {
            found.push(`sibling ${name} slot orders differ: ${orders.join(" vs ")}`);
          }
        }
      }

      const sizes: Record<string, number[]> = {
        focal: [],
        primary: [],
        secondary: [],
        metadata: [],
      };
      for (const el of Array.from(document.querySelectorAll("[data-salience]"))) {
        if (!visible(el) || exempt(el) || el.closest("[data-demo-id]")) continue;
        const tier = el.getAttribute("data-salience") ?? "";
        if (!(tier in sizes)) continue;
        sizes[tier]?.push(Number.parseFloat(getComputedStyle(el).fontSize));
      }
      const max = (tier: string) => Math.max(0, ...(sizes[tier] ?? []));
      if (sizes.focal?.length && sizes.primary?.length && !(max("focal") > max("primary"))) {
        found.push(`focal ${max("focal")} is not larger than primary ${max("primary")}`);
      }
      if (
        sizes.primary?.length &&
        sizes.secondary?.length &&
        !(max("primary") > max("secondary"))
      ) {
        found.push(`primary ${max("primary")} is not larger than secondary ${max("secondary")}`);
      }
      if (
        sizes.secondary?.length &&
        sizes.metadata?.length &&
        !(max("secondary") >= max("metadata"))
      ) {
        found.push(`secondary ${max("secondary")} is smaller than metadata ${max("metadata")}`);
      }

      const parseRgb = (value: string): [number, number, number] | null => {
        const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!match) return null;
        return [Number(match[1]), Number(match[2]), Number(match[3])];
      };
      const channel = (value: number) => {
        const scaled = value / 255;
        return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
      };
      const luminance = (rgb: [number, number, number]) =>
        0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
      const contrast = (a: [number, number, number], b: [number, number, number]) => {
        const lighter = Math.max(luminance(a), luminance(b));
        const darker = Math.min(luminance(a), luminance(b));
        return (lighter + 0.05) / (darker + 0.05);
      };
      const backgroundOf = (el: Element): [number, number, number] => {
        let current: Element | null = el;
        while (current) {
          const rgb = parseRgb(getComputedStyle(current).backgroundColor);
          if (rgb && getComputedStyle(current).backgroundColor !== "rgba(0, 0, 0, 0)") return rgb;
          current = current.parentElement;
        }
        const bodyBg = parseRgb(getComputedStyle(document.body).backgroundColor);
        return bodyBg ?? [255, 255, 255];
      };

      for (const el of Array.from(document.querySelectorAll("[data-salience]"))) {
        if (!visible(el) || exempt(el) || el.closest("[data-demo-id]")) continue;
        const fg = parseRgb(getComputedStyle(el).color);
        if (!fg) continue;
        const ratio = contrast(fg, backgroundOf(el));
        const size = Number.parseFloat(getComputedStyle(el).fontSize);
        const weight = Number.parseInt(getComputedStyle(el).fontWeight, 10);
        const large = size >= 24 || (size >= 18.66 && weight >= 700);
        const min = large ? 3 : 4.5;
        if (ratio + 0.05 < min) {
          found.push(`WCAG contrast ${ratio.toFixed(2)} < ${min} on ${el.tagName.toLowerCase()}`);
        }
      }

      return found;
    },
    {
      couplingPx: COUPLING_PX as Record<string, number>,
      demoCouplingPx: DEMO_COUPLING_PX,
      viewportName: viewport,
      checkMode: checks,
    },
  );

  return issues;
}
