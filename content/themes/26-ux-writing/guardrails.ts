import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "uxwriting-no-generic-destructive-ok",
    themeId: "26",
    title: "破壊的確認で OK / はい 単独ラベルを使わない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    threshold: {
      "web-desktop": "主要ボタンに OK・はい・Yes の単独使用を禁止（辞書リント）",
      "web-mobile": "同上。狭い幅でも動詞ラベルを優先",
      ios: "confirmationDialog の role: .destructive には動詞タイトルを渡す",
      android: "Material Dialog の確認文言は動詞で結果が分かること",
    },
    tools: {
      "web-desktop": ["textlint", "ESLint i18n key audit", "Playwright snapshot"],
      "web-mobile": ["textlint", "Playwright 390px"],
      ios: ["Localizable.xcstrings 検証", "SwiftLint"],
      android: ["Android Lint", "Compose UI Test"],
    },
    rationale:
      "汎用ラベルは正規表現や辞書で警告できるが、操作に合う動詞は文脈判断が必要なため自動修正はしない。",
    sourceIds: ["nng-microcopy", "apple-hig-alerts", "material-3-dialogs"],
  },
  {
    id: "uxwriting-typed-user-facing-errors",
    themeId: "26",
    title: "UI には型付きユーザー向けエラーだけを表示する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["TypeScript DisplayableError 型", "ESLint ban on raw Error.message in JSX"],
      "web-mobile": ["同上", "axe accessible name on alert"],
      ios: ["UserFacingError 型", "SwiftLint"],
      android: ["UserFacingThrowable / sealed class", "detekt"],
    },
    rationale:
      "生の例外メッセージやエラーコードの直出しは静的に弾ける。What / Why / Next の最適な文言はドメイン知識が要る。",
    sourceIds: ["nng-error-message-guidelines", "google-ux-writing-intro"],
  },
] satisfies GuardrailRule[];
