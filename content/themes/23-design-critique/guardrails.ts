import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "critique-goiq-structure",
    themeId: "23",
    title: "UI レビューコメントを Goal / Observation / Impact / Question で書く",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "impossible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["GitHub PR テンプレ", "Figma コメントガイド"],
      "web-mobile": ["同上"],
      ios: ["同上"],
      android: ["同上"],
    },
    rationale: "処方箋だけの指摘を型で完全には止められないが、テンプレで批評文化を固定する。",
    sourceIds: ["nng-heuristics", "wcag-name-role-value"],
  },
  {
    id: "critique-framing-required",
    themeId: "23",
    title: "批評セッション開始時にフィードバック段階（ラフ/最終）と前提制約を宣言する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "impossible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Figma 説明欄テンプレ", "議事テンプレ"],
      "web-mobile": ["同上"],
      ios: ["同上"],
      android: ["同上"],
    },
    rationale: "フレーミングはプロセス。機械検知はできない。",
    sourceIds: ["nng-usability-testing"],
  },
] satisfies GuardrailRule[];
