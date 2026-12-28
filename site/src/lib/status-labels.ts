export type BadgeTone = "possible" | "partial" | "impossible";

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
