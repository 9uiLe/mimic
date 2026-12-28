import {
  BODY1_LEADING_MAX,
  BODY1_LEADING_MIN,
  DEMO_TYPE_ROLE_SPECS,
  MEASURE_BODY_EM,
  MEASURE_BODY_MAX_EM,
  MEASURE_BODY_PX,
  MIN_TYPE_SIZE_PX,
  TYPE_EMPHASIS_SELECTOR,
  TYPE_EMPHASIS_SELECTORS,
  TYPE_EMPHASIS_WEIGHT,
  TYPE_PARTS,
  TYPE_ROLE_SPECS,
  TYPE_ROLES,
  type TypePart,
  type TypeRole,
} from "../schema/tokens";

export type { TypePart, TypeRole };
export {
  BODY1_LEADING_MAX,
  BODY1_LEADING_MIN,
  DEMO_TYPE_ROLE_SPECS,
  MEASURE_BODY_EM,
  MEASURE_BODY_MAX_EM,
  MEASURE_BODY_PX,
  MIN_TYPE_SIZE_PX,
  TYPE_EMPHASIS_SELECTOR,
  TYPE_EMPHASIS_SELECTORS,
  TYPE_EMPHASIS_WEIGHT,
  TYPE_PARTS,
  TYPE_ROLE_SPECS,
  TYPE_ROLES,
};

export const ALLOWED_FONT_SIZES_PX = [22, 21, 20, 18, 17, 16, 14, 13] as const;
export const ALLOWED_FONT_WEIGHTS = [400, 600, 700] as const;
export const COMPACT_TYPE_SIZE_PX = 14;
export const MOBILE_H1_SIZE_PX = 18;
export const MOBILE_H2_SIZE_PX = 16;
export const MOBILE_BODY1_SIZE_PX = 13;
export const DEMO_COMPACT_TYPE_SIZE_PX = 14;
export const DEMO_MOBILE_H1_SIZE_PX = 21;
export const DEMO_MOBILE_H2_SIZE_PX = 17;
export const DEMO_MOBILE_BODY1_SIZE_PX = 14;
export const DEMO_MEASURE_BODY_PX = 560;
export const H2_RENDERED_WEIGHT = 700;
export const MOBILE_TYPE_MAX_WIDTH_PX = 640;
export const COMPACT_SIZE_TOKEN = "var(--type-compact-size)";
export type TypeViewport = "desktop" | "mobile";

export const SALIENCE_TYPE_ROLE = {
  focal: "h1",
  primary: "h2",
  secondary: "body-1",
  supporting: "body-2",
  metadata: "body-2",
} as const;

export const TYPOGRAPHY_EXEMPT_REASONS = [
  "before-demo",
  "dynamic-type-demo",
  "hierarchy-demo",
] as const;
export type TypographyExemptReason = (typeof TYPOGRAPHY_EXEMPT_REASONS)[number];
export const TYPOGRAPHY_EXEMPT_SET = new Set<string>(TYPOGRAPHY_EXEMPT_REASONS);

export const TYPOGRAPHY_PROPERTIES = [
  "font-size",
  "line-height",
  "font-weight",
  "letter-spacing",
  "font",
] as const;
export type TypographyProperty = (typeof TYPOGRAPHY_PROPERTIES)[number];

export type TypographyIssue = {
  file: string;
  line: number;
  property: string;
  value: string;
  message: string;
};

const SIZE_TOKENS = [...TYPE_ROLES.map((role) => `var(--type-${role}-size)`), COMPACT_SIZE_TOKEN];
const LEADING_TOKENS = TYPE_ROLES.map((role) => `var(--type-${role}-leading)`);
const WEIGHT_TOKENS = TYPE_ROLES.map((role) => `var(--type-${role}-weight)`);
const TRACKING_TOKENS = TYPE_ROLES.map((role) => `var(--type-${role}-tracking)`);

export const PROPERTY_TOKEN_SETS = {
  "font-size": new Set(SIZE_TOKENS),
  "line-height": new Set(LEADING_TOKENS),
  "font-weight": new Set(WEIGHT_TOKENS),
  "letter-spacing": new Set(TRACKING_TOKENS),
  font: new Set<string>(),
} as const satisfies Record<TypographyProperty, Set<string>>;

export function typeToken(role: TypeRole, part: TypePart): string {
  return `var(--type-${role}-${part})`;
}

export function isTypographyProperty(value: string): value is TypographyProperty {
  return (TYPOGRAPHY_PROPERTIES as readonly string[]).includes(value);
}

export function isTypographyExemptReason(value: string): value is TypographyExemptReason {
  return TYPOGRAPHY_EXEMPT_SET.has(value);
}

export function isAllowedTypographyValue(property: string, value: string): boolean {
  const trimmed = value
    .trim()
    .replace(/!important$/i, "")
    .trim();
  if (!trimmed) return false;
  if (!isTypographyProperty(property)) return false;
  if (trimmed === "inherit") return true;
  return PROPERTY_TOKEN_SETS[property].has(trimmed);
}

export function checkTypographyCssValue(property: string, value: string): string | null {
  if (isAllowedTypographyValue(property, value)) return null;
  return `${property} must use its matching --type-*-${propertySuffix(property)} token or inherit; raw typography values are forbidden`;
}

function propertySuffix(property: string): string {
  if (property === "font-size") return "size";
  if (property === "line-height") return "leading";
  if (property === "font-weight") return "weight";
  if (property === "letter-spacing") return "tracking";
  return "inherit";
}

export type RenderedTypeTuple = {
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  letterSpacingPx: number;
};

export type TypeTupleTolerance = {
  size: number;
  lineHeight: number;
  tracking: number;
};

function roleSizePx(role: TypeRole, viewport: TypeViewport): number {
  if (viewport === "mobile") {
    if (role === "h1") return MOBILE_H1_SIZE_PX;
    if (role === "h2") return MOBILE_H2_SIZE_PX;
    if (role === "body-1") return MOBILE_BODY1_SIZE_PX;
  }
  return TYPE_ROLE_SPECS[role].sizePx;
}

export function roleTuple(
  role: TypeRole,
  viewport: TypeViewport = "desktop",
): {
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  letterSpacingEm: number;
} {
  const spec = TYPE_ROLE_SPECS[role];
  const fontSize = roleSizePx(role, viewport);
  return {
    fontSize,
    lineHeight: fontSize * spec.leading,
    fontWeight: spec.weight,
    letterSpacingEm: Number.parseFloat(spec.tracking),
  };
}

export function renderedRoleTuples(viewport: TypeViewport = "desktop"): RenderedTypeTuple[] {
  const tuples = TYPE_ROLES.map((role) => {
    const tuple = roleTuple(role, viewport);
    return {
      fontSize: tuple.fontSize,
      lineHeight: tuple.lineHeight,
      fontWeight: tuple.fontWeight,
      letterSpacingPx: tuple.fontSize * tuple.letterSpacingEm,
    };
  });
  // Compact subheading role (h3 / dt): 14px, tight h2 leading (1.3), semibold 600, 0 tracking
  tuples.push({
    fontSize: COMPACT_TYPE_SIZE_PX,
    lineHeight: COMPACT_TYPE_SIZE_PX * TYPE_ROLE_SPECS.h2.leading,
    fontWeight: TYPE_EMPHASIS_WEIGHT,
    letterSpacingPx: 0,
  });
  return tuples;
}

function demoRoleSizePx(role: TypeRole, viewport: TypeViewport): number {
  if (viewport === "mobile") {
    if (role === "h1") return DEMO_MOBILE_H1_SIZE_PX;
    if (role === "h2") return DEMO_MOBILE_H2_SIZE_PX;
    if (role === "body-1") return DEMO_MOBILE_BODY1_SIZE_PX;
  }
  return DEMO_TYPE_ROLE_SPECS[role].sizePx;
}

export function demoRoleTuple(
  role: TypeRole,
  viewport: TypeViewport = "desktop",
): {
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  letterSpacingEm: number;
} {
  const spec = DEMO_TYPE_ROLE_SPECS[role];
  const fontSize = demoRoleSizePx(role, viewport);
  return {
    fontSize,
    lineHeight: fontSize * spec.leading,
    fontWeight: spec.weight,
    letterSpacingEm: Number.parseFloat(spec.tracking),
  };
}

export function demoRoleTuples(viewport: TypeViewport = "desktop"): RenderedTypeTuple[] {
  return TYPE_ROLES.map((role) => {
    const tuple = demoRoleTuple(role, viewport);
    return {
      fontSize: tuple.fontSize,
      lineHeight: tuple.lineHeight,
      fontWeight: tuple.fontWeight,
      letterSpacingPx: tuple.fontSize * tuple.letterSpacingEm,
    };
  });
}

function nearlyEqual(actual: number, expected: number, tolerance: number): boolean {
  return Math.abs(actual - expected) <= tolerance;
}

export function matchesRoleTuple(
  candidate: RenderedTypeTuple,
  allowed: readonly RenderedTypeTuple[],
  tolerance: TypeTupleTolerance,
): boolean {
  return allowed.some(
    (tuple) =>
      nearlyEqual(candidate.fontSize, tuple.fontSize, tolerance.size) &&
      nearlyEqual(candidate.lineHeight, tuple.lineHeight, tolerance.lineHeight) &&
      candidate.fontWeight === tuple.fontWeight &&
      nearlyEqual(candidate.letterSpacingPx, tuple.letterSpacingPx, tolerance.tracking),
  );
}

export function matchesEmphasisTuple(
  candidate: RenderedTypeTuple,
  allowed: readonly RenderedTypeTuple[],
  tolerance: TypeTupleTolerance,
): boolean {
  if (candidate.fontWeight !== TYPE_EMPHASIS_WEIGHT) return false;
  return allowed.some(
    (tuple) =>
      nearlyEqual(candidate.fontSize, tuple.fontSize, tolerance.size) &&
      nearlyEqual(candidate.lineHeight, tuple.lineHeight, tolerance.lineHeight) &&
      nearlyEqual(candidate.letterSpacingPx, tuple.letterSpacingPx, tolerance.tracking),
  );
}

export function matchesHeadingTuple(
  candidate: RenderedTypeTuple,
  allowed: readonly RenderedTypeTuple[],
  tolerance: TypeTupleTolerance,
  viewport: TypeViewport = "desktop",
): boolean {
  if (candidate.fontWeight !== H2_RENDERED_WEIGHT) return false;
  const h2 = roleTuple("h2", viewport);
  return allowed.some(
    (tuple) =>
      nearlyEqual(tuple.fontSize, h2.fontSize, tolerance.size) &&
      nearlyEqual(candidate.fontSize, tuple.fontSize, tolerance.size) &&
      nearlyEqual(candidate.lineHeight, tuple.lineHeight, tolerance.lineHeight) &&
      nearlyEqual(candidate.letterSpacingPx, tuple.letterSpacingPx, tolerance.tracking),
  );
}

export function typographyTupleAllowed(
  candidate: RenderedTypeTuple,
  options: {
    emphasis: boolean;
    heading?: boolean;
    allowed?: readonly RenderedTypeTuple[];
    tolerance?: TypeTupleTolerance;
    viewport?: TypeViewport;
  },
): boolean {
  const viewport = options.viewport ?? "desktop";
  const allowed = options.allowed ?? renderedRoleTuples(viewport);
  const tolerance = options.tolerance ?? { size: 0.6, lineHeight: 0.8, tracking: 0.4 };
  if (matchesRoleTuple(candidate, allowed, tolerance)) return true;
  if (options.heading && matchesHeadingTuple(candidate, allowed, tolerance, viewport)) return true;
  return options.emphasis && matchesEmphasisTuple(candidate, allowed, tolerance);
}
