import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "field-message-slot-reserved",
    themeId: "65",
    title: "helper/error 用メッセージスロットを min-height で常時確保する",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "メッセージ出現時 Δlayout ≤ 2px",
      "web-mobile": "メッセージ出現時 Δlayout ≤ 2px",
    },
    tools: {
      "web-desktop": ["Playwright レイアウト計測", "デモ比較"],
      "web-mobile": ["Playwright 390px"],
    },
    rationale: "領域予約がないとエラー表示で CTA が動き誤タップする。",
    sourceIds: ["wcag-error-suggestion", "web-vitals-cls"],
  },
  {
    id: "field-font-size-16",
    themeId: "65",
    title: "モバイル Web の入力 font-size は 16px 以上",
    platforms: ["web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-mobile": ["computed font-size", "Playwright 390px"],
    },
    rationale: "16px 未満は iOS でフォーカスズームを招く。",
    sourceIds: ["mdn-input-font-size-ios", "hoober-hold-mobile"],
  },
  {
    id: "field-validation-blur-first",
    themeId: "65",
    title: "初回検証は blur、エラー後は入力で解除（reward early, punish late）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["操作再現テスト"],
      "web-mobile": ["操作再現テスト"],
      ios: ["XCTest 操作再現", "レビュー"],
      android: ["Compose UI Test", "レビュー"],
    },
    rationale: "途中値を即エラーにすると入力中断と離脱を招く。",
    sourceIds: ["wcag-error-suggestion", "wcag-error-identification"],
  },
];
