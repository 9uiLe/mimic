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

export const ALLOWED_FONT_SIZES_PX = [24, 22, 21, 20, 18, 17, 16, 15, 14, 13] as const;
export const ALLOWED_FONT_WEIGHTS = [400, 500, 600, 700] as const;
export const DEMO_HEADING_SIZE_PX = 24;
export const DEMO_HEADING_LEADING_PX = 30;
export const DEMO_INTRO_SIZE_PX = 16;
export const DEMO_INTRO_LEADING_PX = 24;
export const DEMO_TAB_SIZE_PX = 13;
export const DEMO_TAB_LEADING_PX = 18;
export const DEMO_CTA_SIZE_PX = 15;
export const DEMO_TOGGLE_SIZE_PX = 14;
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
export const DEMO_HEADING_SIZE_TOKEN = "var(--type-demo-heading-size)";
export const DEMO_HEADING_LEADING_TOKEN = "var(--type-demo-heading-leading)";
export const DEMO_INTRO_SIZE_TOKEN = "var(--type-demo-intro-size)";
export const DEMO_INTRO_LEADING_TOKEN = "var(--type-demo-intro-leading)";
export const DEMO_TAB_SIZE_TOKEN = "var(--type-demo-tab-size)";
export const DEMO_TAB_LEADING_TOKEN = "var(--type-demo-tab-leading)";
export const DEMO_CTA_SIZE_TOKEN = "var(--type-demo-cta-size)";
export const DEMO_CTA_LEADING_TOKEN = "var(--type-demo-cta-leading)";
export const DEMO_TOGGLE_SIZE_TOKEN = "var(--type-demo-toggle-size)";
export const DEMO_TOGGLE_LEADING_TOKEN = "var(--type-demo-toggle-leading)";
export const DEMO_TAB_WEIGHT_TOKEN = "var(--type-demo-tab-weight)";
export const DEMO_TAB_SELECTED_WEIGHT_TOKEN = "var(--type-demo-tab-selected-weight)";
export const DEMO_CTA_WEIGHT_TOKEN = "var(--type-demo-cta-weight)";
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
  "typography-demo",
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

const SIZE_TOKENS = [
  ...TYPE_ROLES.map((role) => `var(--type-${role}-size)`),
  COMPACT_SIZE_TOKEN,
  DEMO_HEADING_SIZE_TOKEN,
  DEMO_INTRO_SIZE_TOKEN,
  DEMO_TAB_SIZE_TOKEN,
  DEMO_CTA_SIZE_TOKEN,
  DEMO_TOGGLE_SIZE_TOKEN,
  "var(--type-recipe-size-sm)",
  "var(--type-recipe-size-md)",
  "var(--type-recipe-size-lg)",
];
const LEADING_TOKENS = [
  ...TYPE_ROLES.map((role) => `var(--type-${role}-leading)`),
  DEMO_HEADING_LEADING_TOKEN,
  DEMO_INTRO_LEADING_TOKEN,
  DEMO_TAB_LEADING_TOKEN,
  DEMO_CTA_LEADING_TOKEN,
  DEMO_TOGGLE_LEADING_TOKEN,
  "var(--type-recipe-leading-tight)",
  "var(--type-recipe-leading-loose)",
];
const WEIGHT_TOKENS = [
  ...TYPE_ROLES.map((role) => `var(--type-${role}-weight)`),
  DEMO_TAB_WEIGHT_TOKEN,
  DEMO_TAB_SELECTED_WEIGHT_TOKEN,
  DEMO_CTA_WEIGHT_TOKEN,
];
const TRACKING_TOKENS = [
  ...TYPE_ROLES.map((role) => `var(--type-${role}-tracking)`),
  "var(--type-recipe-tracking-tight)",
  "var(--type-recipe-tracking-normal)",
  "var(--type-recipe-tracking-wide)",
];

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
  tuples.push(...demoChromeTuples());
  return tuples;
}

export function demoChromeTuples(): RenderedTypeTuple[] {
  return [
    {
      fontSize: DEMO_HEADING_SIZE_PX,
      lineHeight: DEMO_HEADING_LEADING_PX,
      fontWeight: 600,
      letterSpacingPx: 0,
    },
    {
      fontSize: DEMO_INTRO_SIZE_PX,
      lineHeight: DEMO_INTRO_LEADING_PX,
      fontWeight: 400,
      letterSpacingPx: 0,
    },
    {
      fontSize: DEMO_TAB_SIZE_PX,
      lineHeight: DEMO_TAB_LEADING_PX,
      fontWeight: 400,
      letterSpacingPx: 0,
    },
    {
      fontSize: DEMO_TAB_SIZE_PX,
      lineHeight: DEMO_TAB_LEADING_PX,
      fontWeight: 500,
      letterSpacingPx: 0,
    },
    {
      fontSize: DEMO_CTA_SIZE_PX,
      lineHeight: 21,
      fontWeight: 600,
      letterSpacingPx: 0,
    },
    {
      fontSize: DEMO_TOGGLE_SIZE_PX,
      lineHeight: 21,
      fontWeight: 400,
      letterSpacingPx: 0,
    },
    ...recipeTypeTuples(),
  ];
}

function recipeTypeTuples(): RenderedTypeTuple[] {
  const sizes = [13, 16, 19];
  const leadings = [1.2, 1.75];
  const trackings = [-0.04, 0.02, 0.12];
  const tuples: RenderedTypeTuple[] = [];
  for (const fontSize of sizes) {
    for (const leading of leadings) {
      for (const tracking of trackings) {
        tuples.push({
          fontSize,
          lineHeight: fontSize * leading,
          fontWeight: 400,
          letterSpacingPx: fontSize * tracking,
        });
      }
    }
  }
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
  return [
    ...TYPE_ROLES.map((role) => {
      const tuple = demoRoleTuple(role, viewport);
      return {
        fontSize: tuple.fontSize,
        lineHeight: tuple.lineHeight,
        fontWeight: tuple.fontWeight,
        letterSpacingPx: tuple.fontSize * tuple.letterSpacingEm,
      };
    }),
    ...demoChromeTuples(),
  ];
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
