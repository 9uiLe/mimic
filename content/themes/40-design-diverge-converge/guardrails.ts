import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "three-structural-directions",
    themeId: "40",
    title: "解決案の段階で構造の異なる案を3つ以上記録する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["設計判断テンプレートの検査", "PR 説明欄チェックリスト"],
      "web-mobile": ["同左"],
      ios: ["同左"],
      android: ["同左"],
    },
    rationale:
      "比較対象がないと早期収束し、レビューが表面の好みに偏る。案の数は記録から機械的に数えられる。",
    sourceIds: ["design-council-double-diamond", "nng-heuristics"],
  },
  {
    id: "decision-record-scores",
    themeId: "40",
    title: "各案に事前に定めた評価軸の点数と選定理由を残す",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["ディシジョンレコードの空欄検知", "表形式テンプレート lint"],
      "web-mobile": ["同左"],
      ios: ["同左"],
      android: ["同左"],
    },
    rationale:
      "点数の妥当性は人が決めるが、記入漏れや理由の欠落はテンプレートで検査できる。",
    sourceIds: ["design-council-double-diamond"],
  },
];