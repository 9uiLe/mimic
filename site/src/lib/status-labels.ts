export type BadgeTone = "possible" | "partial" | "impossible";
export type RoleTone = "core" | "applies" | "not-applicable";

export function detectLabel(value: string): string {
  if (value === "possible") return "検知可";
  if (value === "partial") return "一部可";
  if (value === "impossible") return "不可";
  return value;
}

export function autofixLabel(value: string): string {
  if (value === "possible") return "修正可";
  if (value === "partial") return "一部可";
  if (value === "impossible") return "不可";
  return value;
}

export function statusTone(value: string): BadgeTone {
  if (value === "possible") return "possible";
  if (value === "partial") return "partial";
  return "impossible";
}

export function roleLabel(role: string): string {
  if (role === "core") return "中核";
  if (role === "applies") return "適用";
  if (role === "not-applicable") return "対象外";
  return role;
}

export function roleTone(role: string): RoleTone {
  if (role === "core") return "core";
  if (role === "applies") return "applies";
  return "not-applicable";
}
