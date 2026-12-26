import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "trial-terms-from-store",
    themeId: "32",
    title: "トライアル文言をストア商品情報から生成し、価格・期間の食い違いを防ぐ",
    platforms: ["ios", "android", "web-mobile", "web-desktop"],
    detect: "possible",
    autofix: "partial",
    tools: {
      ios: ["StoreKit 2 単体テスト", "スナップショット"],
      android: ["Play Billing Library テスト"],
      "web-mobile": ["結合テスト（Stripe 等）"],
      "web-desktop": ["結合テスト（Stripe 等）"],
    },
    rationale:
      "displayPrice を唯一の情報源にすれば不一致は検知できる。説明の分かりやすさは人が判断する。",
    sourceIds: ["apple-subscription-storekit", "google-play-billing"],
  },
  {
    id: "cancel-path-depth",
    themeId: "32",
    title: "解約入口から確定までの画面数に上限を設け、テストで計測する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Playwright フロー計測"],
      "web-mobile": ["Playwright"],
      ios: ["XCUITest"],
      android: ["Espresso / Compose UI Test"],
    },
    rationale: "タップ数は数えられるが、何画面が妥当かは法令・製品判断。",
    sourceIds: ["apple-hig-in-app-purchase", "google-play-billing"],
  },
];
