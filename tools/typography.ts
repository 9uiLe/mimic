export const TYPE_ROLES = ["h1", "h2", "body-1", "body-2"] as const;
export type TypeRole = (typeof TYPE_ROLES)[number];

export type TypeRoleSpec = {
  sizePx: number;
  leading: number;
  weight: number;
  tracking: string;
};

export const TYPE_ROLE_SPECS: Record<TypeRole, TypeRoleSpec> = {
  h1: { sizePx: 24, leading: 1.25, weight: 700, tracking: "-0.02em" },
  h2: { sizePx: 18, leading: 1.35, weight: 600, tracking: "-0.01em" },
  "body-1": { sizePx: 15, leading: 1.65, weight: 400, tracking: "0em" },
  "body-2": { sizePx: 12, leading: 1.5, weight: 400, tracking: "0.01em" },
};

export const MEASURE_BODY_EM = 40;
export const MEASURE_BODY_MAX_EM = 42;
export const MEASURE_BODY_PX = 600;
export const MIN_TYPE_SIZE_PX = 12;
export const BODY1_LEADING_MIN = 1.6;
export const BODY1_LEADING_MAX = 1.85;
export const ALLOWED_FONT_SIZES_PX = [24, 18, 15, 12] as const;
export const ALLOWED_FONT_WEIGHTS = [400, 600, 700] as const;

export const SALIENCE_TYPE_ROLE = {
  focal: "h1",
  primary: "h2",
  secondary: "body-1",
  supporting: "body-2",
  metadata: "body-2",
} as const;

export type TypographyIssue = {
  file: string;
  line: number;
  property: string;
  value: string;
  message: string;
};

const TOKEN_VAR = /^var\(--type-(?:h1|h2|body-1|body-2)-(?:size|leading|weight|tracking)\)$/;

export function typeToken(
  role: TypeRole,
  part: "size" | "leading" | "weight" | "tracking",
): string {
  return `var(--type-${role}-${part})`;
}

export function isAllowedTypographyValue(property: string, value: string): boolean {
  const trimmed = value
    .trim()
    .replace(/!important$/i, "")
    .trim();
  if (!trimmed) return false;
  if (trimmed === "inherit") return true;
  if (property === "font" && trimmed === "inherit") return true;
  if (TOKEN_VAR.test(trimmed)) return true;
  return false;
}

export function checkTypographyCssValue(property: string, value: string): string | null {
  if (isAllowedTypographyValue(property, value)) return null;
  return `${property} must use a --type-* token or inherit; raw typography values are forbidden`;
}

export function roleTuple(role: TypeRole): {
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
} {
  const spec = TYPE_ROLE_SPECS[role];
  return {
    fontSize: spec.sizePx,
    lineHeight: spec.sizePx * spec.leading,
    fontWeight: spec.weight,
  };
}
