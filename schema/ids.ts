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

export const PHASE_COUNT = 12;
export const THEME_COUNT = 62;

export const THEME_ID_PATTERN = /^\d{2}$/;
export const THEME_SLUG_PATTERN = /^\d{2}-[a-z0-9-]+$/;

export function isThemeId(value: string): boolean {
  if (!THEME_ID_PATTERN.test(value)) return false;
  const id = Number.parseInt(value, 10);
  return id >= 1 && id <= THEME_COUNT;
}
