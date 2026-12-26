export const PLATFORM_IDS = ["web-desktop", "web-mobile", "ios", "android"] as const;
export type PlatformId = (typeof PLATFORM_IDS)[number];

export const THEME_STATUSES = ["complete", "planned"] as const;
export type ThemeStatus = (typeof THEME_STATUSES)[number];

export const LANE_ROLES = ["core", "applies"] as const;
export type LaneRole = (typeof LANE_ROLES)[number];

export const DETECTABILITY = ["possible", "partial", "impossible"] as const;
export type Detectability = (typeof DETECTABILITY)[number];

export const AUTOFIX = ["possible", "partial", "impossible"] as const;
export type Autofix = (typeof AUTOFIX)[number];

export const CATEGORY_IDS = [
  "visual-brand",
  "interaction-motion",
  "ia-flow",
  "components-craft",
  "systems-quality",
  "research-strategy-ai",
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];
export const CATEGORY_COUNT = CATEGORY_IDS.length;

export const THEME_COUNT = 71;

export const THEME_ID_PATTERN = /^\d{2}$/;
export const THEME_SLUG_PATTERN = /^\d{2}-[a-z0-9-]+$/;

/** Component-anatomy themes that must keep a designEngineering block. */
export const DESIGN_ENGINEERING_THEME_IDS = [
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "47",
  "48",
  "49",
  "50",
  "59",
  "60",
  "61",
  "62",
  "63",
  "64",
  "65",
  "66",
  "67",
  "68",
  "69",
  "70",
  "71",
] as const;

export function isThemeId(value: string): boolean {
  if (!THEME_ID_PATTERN.test(value)) return false;
  const id = Number.parseInt(value, 10);
  return id >= 1 && id <= THEME_COUNT;
}

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}

export function requiresDesignEngineering(themeId: string): boolean {
  return (DESIGN_ENGINEERING_THEME_IDS as readonly string[]).includes(themeId);
}
