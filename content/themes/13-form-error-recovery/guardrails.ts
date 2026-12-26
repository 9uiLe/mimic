import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "persistent-field-labels",
    themeId: "13",
    title: "フォーム入力はプレースホルダだけにせず、常時見えるラベルを付ける",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["axe-core label", "Labeled input ラッパー"],
      "web-mobile": ["axe-core label", "Playwright"],
      ios: ["LabeledTextField 必須", "Accessibility Audit"],
      android: ["TextField label 必須", "Compose UI Test"],
    },
    rationale:
      "label の欠落は機械検知できる。文言の親切さやエラー回復の具体性は人間レビューが必要。",
    sourceIds: ["nng-error-recovery", "wcag-name-role-value"],
  },
];
