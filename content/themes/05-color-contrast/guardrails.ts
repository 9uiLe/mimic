import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "color-text-contrast-aa",
    themeId: "05",
    title: "通常テキストとその背景のコントラスト比は WCAG AA を満たす",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "4.5:1（通常テキスト）",
      "web-mobile": "4.5:1（通常テキスト）",
      ios: "4.5:1 を下限の目安",
      android: "4.5:1（通常）/ 3:1（大きい文字）",
    },
    tools: {
      "web-desktop": ["axe-core color-contrast", "Playwright + axe"],
      "web-mobile": ["axe-core color-contrast", "Playwright + axe"],
      ios: ["Xcode Accessibility Audit"],
      android: ["Accessibility Scanner", "Compose UI Test"],
    },
    rationale:
      "輝度比は計算できる。機械的な色変更はセマンティック色や階層を崩すため、検知中心でトークン調整は人が判断する。",
    sourceIds: ["wcag-contrast-minimum", "material-3-accessibility"],
  },
  {
    id: "color-semantic-tokens-only",
    themeId: "05",
    title: "UI 色はセマンティックカラートークンから選び、生の hex/rgb を直書きしない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Stylelint color-no-hex", "ESLint design-tokens"],
      "web-mobile": ["Stylelint"],
      ios: ["SwiftLint color tokens"],
      android: ["detekt", "Android Lint"],
    },
    rationale:
      "トークン外の直書きは静的解析で拾える。60-30-10 やダークモードはトークン設計に寄せる。",
    sourceIds: ["material-3", "wcag-use-of-color"],
  },
  {
    id: "color-not-only-channel-for-state",
    themeId: "05",
    title: "状態（成功・警告・エラー）は色だけに依存しない（アイコン・ラベル併用）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["axe-core の色依存ヒューリスティック", "role + テキスト有無"],
      "web-mobile": ["axe-core"],
      ios: ["Accessibility Audit"],
      android: ["Accessibility Scanner"],
    },
    rationale: "色のみの状態は一部ヒューリスティックで疑わしいが、意味が通じるかはレビューが必要。",
    sourceIds: ["wcag-use-of-color", "nng-visual-hierarchy"],
  },
];
