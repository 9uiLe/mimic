export const HUB_FILTERS = [
  ["all", "すべて"],
  ["p1-2", "Phase 1–2"],
  ["p3-4", "Phase 3–4"],
  ["p5-6", "Phase 5–6"],
  ["p7-9", "Phase 7–9"],
  ["p10-12", "Phase 10–12"],
] as const;

export type HubFilterId = (typeof HUB_FILTERS)[number][0];

export function themeMatchesHubFilter(phase: number, filter: HubFilterId): boolean {
  if (filter === "all") return true;
  if (filter === "p1-2") return phase <= 2;
  if (filter === "p3-4") return phase >= 3 && phase <= 4;
  if (filter === "p5-6") return phase >= 5 && phase <= 6;
  if (filter === "p7-9") return phase >= 7 && phase <= 9;
  return phase >= 10;
}
