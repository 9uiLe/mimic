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

export const PILOT_THEME_IDS = ["01", "09", "17", "18", "37"] as const;

export const PHASE_COUNT = 11;
export const THEME_COUNT = 50;
