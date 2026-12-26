import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "ddr-required-major-ui",
    themeId: "22",
    title: "情報構造・ログイン壁など大きな UI 判断に DDR（得る/捨てる/撤回条件）を残す",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["PR テンプレ必須セクション CI", "docs/adr リンタ"],
      "web-mobile": ["同上"],
      ios: ["PR チェック", "App Review 制約の明記"],
      android: ["同上"],
    },
    rationale: "セクション欠落は検知できるが、トレードオフの正しさは人が決める。",
    sourceIds: ["google-heart-framework", "nng-usability-testing"],
  },
  {
    id: "reversal-metrics-defined",
    themeId: "22",
    title: "採用した UI 案に数値の撤回条件（Reversal Criteria）を事前定義する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "possible",
    tools: {
      "web-desktop": ["Feature Flag + メトリクスアラート"],
      "web-mobile": ["同上"],
      ios: ["Firebase Remote Config"],
      android: ["Remote Config", "Play 指標"],
    },
    rationale: "閾値監視は自動化できるが、閾値設定はチーム合意が必要。",
    sourceIds: ["google-heart-framework"],
  },
] satisfies GuardrailRule[];
