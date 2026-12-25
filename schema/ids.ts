export const PLATFORM_IDS = ["web-desktop", "web-mobile", "ios", "android"] as const;
export type PlatformId = (typeof PLATFORM_IDS)[number];

export const THEME_STATUSES = ["complete", "queued"] as const;
export type ThemeStatus = (typeof THEME_STATUSES)[number];

export const LANE_ROLES = ["core", "applies", "n/a"] as const;
export type LaneRole = (typeof LANE_ROLES)[number];

export const DETECTABILITY = ["possible", "partial", "impossible"] as const;
export type Detectability = (typeof DETECTABILITY)[number];

export const CODE_LANGUAGES = ["html", "css", "tsx", "swift", "kotlin"] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

export const PLATFORM_CODE_LANGUAGE: Record<PlatformId, CodeLanguage[]> = {
  "web-desktop": ["html", "css", "tsx"],
  "web-mobile": ["html", "css", "tsx"],
  ios: ["swift"],
  android: ["kotlin"],
};
