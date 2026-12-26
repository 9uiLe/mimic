import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "user-facing-labels-not-internal",
    themeId: "10",
    title: "画面ラベルはユーザー用事の言葉にし、内部コード名や DTO 名を露出しない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["用語リストとの diff", "i18n キー監査"],
      "web-mobile": ["用語リストとの diff", "Playwright スナップショット"],
      ios: ["SwiftLint カスタム", "Preview レビュー"],
      android: ["detekt カスタム", "Compose Preview"],
    },
    rationale:
      "Enum 名や API フィールド名の直出しは静的に拾える場合があるが、概念の妥当性はドメイン理解が必要。",
    sourceIds: ["nng-mental-models", "nng-heuristics"],
  },
];
