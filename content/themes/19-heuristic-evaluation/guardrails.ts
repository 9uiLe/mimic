import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "async-feedback-states",
    themeId: "19",
    title: "保存・送信・削除の非同期操作に loading / success / error の3状態を示す",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "partial",
    threshold: {
      "web-desktop": "aria-busy またはライブリージョンで進行中を通知",
      "web-mobile": "同上。狭い画面でも状態テキストが欠けない",
      ios: "ProgressView / ラベルで #1 状態視認性",
      android: "LinearProgressIndicator / Snackbar で状態を分離",
    },
    tools: {
      "web-desktop": ["Playwright", "axe-core aria-busy", "UI テスト"],
      "web-mobile": ["Playwright 390px", "axe-core"],
      ios: ["XCUITest", "Xcode Accessibility Audit"],
      android: ["Compose UI Test", "Espresso"],
    },
    rationale: "状態型の欠落は検知しうるが、文言の回復可能性はヒューリスティック評価が必要。",
    sourceIds: ["nng-heuristics", "wcag-name-role-value"],
  },
  {
    id: "destructive-separated-from-primary",
    themeId: "19",
    title: "取り消せない破壊操作を主 CTA の隣・同じ見た目に置かない（原則 #5）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["コンポーネント API 検査", "Playwright レイアウト"],
      "web-mobile": ["Playwright", "タップ領域距離計測"],
      ios: ["SwiftLint カスタム", "XCUITest"],
      android: ["Compose UI Test", "Lint"],
    },
    rationale: "構造的な近接は検査できるが、確認の重さはドメイン次第。",
    sourceIds: ["nng-heuristics", "material-3"],
  },
] satisfies GuardrailRule[];
