import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "consent-default-false",
    themeId: "31",
    title: "同意チェックボックスの初期値を未選択に固定する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["ESLint", "コンポーネント単体テスト"],
      "web-mobile": ["ESLint", "Playwright"],
      ios: ["SwiftLint", "スナップショットテスト"],
      android: ["Lint", "Compose UI Test"],
    },
    rationale: "初期値 true はコードから検知し、型や Lint で false / null に固定できる。",
    sourceIds: ["ftc-dark-patterns", "deceptive-design"],
  },
  {
    id: "decline-copy-lint",
    themeId: "31",
    title: "拒否ボタンに既知のコンファームシェイミング文言を含めない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["文字列 Lint", "i18n カタログ検査"],
      "web-mobile": ["文字列 Lint"],
      ios: ["Swift 文字列カタログ Lint"],
      android: ["リソース XML 検査"],
    },
    rationale: "辞書照合はできるが、皮肉や言い換えはすり抜ける。置換後の中立性は人が確認する。",
    sourceIds: ["nng-dark-patterns", "deceptive-design"],
  },
];
