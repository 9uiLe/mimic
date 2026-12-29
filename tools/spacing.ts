import { ALLOWED_SPACING_PX } from "../schema/tokens";

export { ALLOWED_SPACING_PX };
export const ALLOWED_SPACING_SET = new Set<number>(ALLOWED_SPACING_PX);
export const ALLOWED_SPACE_VARS = new Set(ALLOWED_SPACING_PX.map((value) => `--space-${value}`));

export const SPACING_EXEMPT_ATTR = "data-spacing-exempt";
export const SPACING_EXEMPT_VALUE = "before-demo";
export const SPACING_PREVIEW_EXEMPT_VALUE = "preview-demo";

const PHYSICAL_AND_LOGICAL = [
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "padding-block",
  "padding-block-start",
  "padding-block-end",
  "padding-inline",
  "padding-inline-start",
  "padding-inline-end",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "margin-block",
  "margin-block-start",
  "margin-block-end",
  "margin-inline",
  "margin-inline-start",
  "margin-inline-end",
  "gap",
  "row-gap",
  "column-gap",
  "grid-gap",
  "grid-row-gap",
  "grid-column-gap",
] as const;

export type SpacingProperty = (typeof PHYSICAL_AND_LOGICAL)[number];

const PROPERTY_SET = new Set<string>(PHYSICAL_AND_LOGICAL);

export function camelToKebab(name: string): string {
  return name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

export function normalizeSpacingProperty(name: string): SpacingProperty | null {
  const kebab = camelToKebab(name.trim());
  return PROPERTY_SET.has(kebab) ? (kebab as SpacingProperty) : null;
}

export function isMarginProperty(property: SpacingProperty): boolean {
  return property === "margin" || property.startsWith("margin-");
}

export function isGapProperty(property: SpacingProperty): boolean {
  return (
    property === "gap" ||
    property === "row-gap" ||
    property === "column-gap" ||
    property === "grid-gap" ||
    property === "grid-row-gap" ||
    property === "grid-column-gap"
  );
}

export function allowsHorizontalAuto(property: SpacingProperty): boolean {
  return (
    property === "margin" ||
    property === "margin-left" ||
    property === "margin-right" ||
    property === "margin-inline" ||
    property === "margin-inline-start" ||
    property === "margin-inline-end"
  );
}

export type SpacingIssue = {
  file: string;
  line: number;
  property: string;
  value: string;
  message: string;
};

export function isAllowedSpacingPx(value: number): boolean {
  return value === 0 || ALLOWED_SPACING_SET.has(value);
}

export function nearestScaleHint(value: number): string {
  const allowed = [0, ...ALLOWED_SPACING_PX];
  let best = allowed[0] ?? 0;
  let bestDelta = Math.abs(value - best);
  for (const candidate of allowed) {
    const delta = Math.abs(value - candidate);
    if (delta < bestDelta) {
      best = candidate;
      bestDelta = delta;
    }
  }
  return `${best}px`;
}

function stripImportant(value: string): string {
  return value.replace(/\s*!important\s*$/i, "").trim();
}

export function splitCssValues(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  for (const char of value.trim()) {
    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (/\s/.test(char) && depth === 0) {
      if (current) {
        parts.push(current);
        current = "";
      }
      continue;
    }
    current += char;
  }
  if (current) parts.push(current);
  return parts;
}

function isZeroToken(token: string): boolean {
  return /^(?:0(?:\.0+)?(?:px|rem|em)?)$/i.test(token);
}

function parsePxLiteral(token: string): number | null {
  const match = /^(-?\d+(?:\.\d+)?)px$/i.exec(token);
  if (!match?.[1]) return null;
  return Number(match[1]);
}

function parseVarToken(token: string): string | null {
  const match = /^var\(\s*(--[a-z0-9-]+)\s*\)$/i.exec(token);
  return match?.[1] ?? null;
}

function autoAllowedForSlot(property: SpacingProperty, tokenCount: number, index: number): boolean {
  if (!allowsHorizontalAuto(property)) return false;
  if (property === "margin-left" || property === "margin-right") return true;
  if (
    property === "margin-inline" ||
    property === "margin-inline-start" ||
    property === "margin-inline-end"
  ) {
    return true;
  }
  if (property !== "margin") return false;
  if (tokenCount === 1) return false;
  if (tokenCount === 2) return index === 1;
  if (tokenCount === 3) return index === 1;
  if (tokenCount === 4) return index === 1 || index === 3;
  return false;
}

export function checkSpacingCssValue(property: SpacingProperty, rawValue: string): string | null {
  const value = stripImportant(rawValue);
  if (!value) return "empty spacing value";

  if (/^(?:inherit|initial|unset|revert|revert-layer)$/i.test(value)) {
    return `${property}: ${value} is not an allowed spacing token`;
  }

  if (isGapProperty(property) && /^normal$/i.test(value)) {
    return null;
  }

  if (/\b(?:clamp|calc|min|max)\s*\(/i.test(value)) {
    return `${property}: ${value} uses a function; only 0, auto (horizontal centering), scale px, or --space-* tokens are allowed`;
  }

  const tokens = splitCssValues(value);
  if (tokens.length === 0) return `${property}: empty spacing value`;
  if (
    property !== "padding" &&
    property !== "margin" &&
    property !== "gap" &&
    property !== "grid-gap"
  ) {
    if (tokens.length !== 1) {
      return `${property}: ${value} must be a single spacing value`;
    }
  }
  if ((property === "gap" || property === "grid-gap") && tokens.length > 2) {
    return `${property}: ${value} has too many values`;
  }
  if ((property === "padding" || property === "margin") && tokens.length > 4) {
    return `${property}: ${value} has too many values`;
  }
  if ((property.endsWith("-block") || property.endsWith("-inline")) && tokens.length > 2) {
    return `${property}: ${value} has too many values`;
  }

  for (const [index, token] of tokens.entries()) {
    if (isZeroToken(token)) continue;

    if (/^auto$/i.test(token)) {
      if (!autoAllowedForSlot(property, tokens.length, index)) {
        return `${property}: auto is allowed only for horizontal centering`;
      }
      continue;
    }

    const variable = parseVarToken(token);
    if (variable) {
      if (
        variable === "--demo-preview-inset" &&
        !isMarginProperty(property) &&
        !isGapProperty(property)
      ) {
        continue;
      }
      if (!ALLOWED_SPACE_VARS.has(variable)) {
        return `${property}: ${token} is not one of ${ALLOWED_SPACING_PX.map((v) => `--space-${v}`).join(", ")}`;
      }
      continue;
    }

    const px = parsePxLiteral(token);
    if (px !== null) {
      if (!Number.isInteger(px) || !isAllowedSpacingPx(px)) {
        return `${property}: ${token} is outside the spacing scale {0, ${ALLOWED_SPACING_PX.join(", ")}}px`;
      }
      continue;
    }

    if (/^-?\d+(?:\.\d+)?(?:rem|em|%|vh|vw|ch|ex)$/i.test(token)) {
      return `${property}: ${token} must use px or a --space-* token, not relative units`;
    }

    return `${property}: ${token} is not an allowed spacing value`;
  }

  return null;
}

export function checkSpacingJsValue(property: string, value: string | number): string | null {
  const normalized = normalizeSpacingProperty(property);
  if (!normalized) return `${property}: not a spacing property`;
  if (typeof value === "number") {
    if (!Number.isInteger(value) || !isAllowedSpacingPx(value)) {
      return `${normalized}: ${value} is outside the spacing scale {0, ${ALLOWED_SPACING_PX.join(", ")}}`;
    }
    return null;
  }
  return checkSpacingCssValue(normalized, value);
}
