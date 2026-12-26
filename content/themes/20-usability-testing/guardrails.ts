import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "usability-task-non-leading",
    themeId: "20",
    title: "ユーザビリティテストのタスク文に画面上のラベル名で誘導しない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "impossible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["レビューチェックリスト", "テスト設計テンプレ Lint"],
      "web-mobile": ["同上"],
      ios: ["同上"],
      android: ["同上"],
    },
    rationale:
      "自然言語の誘導は機械判定できないが、PR テンプレでタスク草案を人が点検する運用で担保する。",
    sourceIds: ["nng-usability-testing", "nng-five-users"],
  },
  {
    id: "usability-log-facts-separated",
    themeId: "20",
    title: "観察ログで事実・発話・解釈・要望を分けて記録する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "impossible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["スプレッドシートテンプレ", "動画タイムスタンプ"],
      "web-mobile": ["実機録画 + タイムコード"],
      ios: ["TestFlight 録画", "Notes テンプレ"],
      android: ["画面録画", "Firebase Test Lab"],
    },
    rationale: "ログ品質は定性だが、テンプレ構造で「好評」のみの結論を防ぐ。",
    sourceIds: ["nng-usability-testing"],
  },
] satisfies GuardrailRule[];
