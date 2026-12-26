import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "discovery-hypothesis-template",
    themeId: "36",
    title: "仕様・チケットに用事・仮説・成功基準の欄を必須にする",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Issue テンプレートの必須フィールド検査", "PR 本文のチェックリスト bot"],
      "web-mobile": ["Issue テンプレートの必須フィールド検査"],
      ios: ["チケットテンプレートの Lint", "設計レビューのチェックリスト"],
      android: ["チケットテンプレートの Lint", "設計レビューのチェックリスト"],
    },
    rationale:
      "欄の有無と空欄は機械的に見つけられる。中身が本当の課題を捉えているかは観察と対話が必要。",
    sourceIds: ["nng-discovery-deliver", "nng-heuristics"],
  },
];
