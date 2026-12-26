import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "list-row-min-height-44",
    themeId: "46",
    title: "リスト行の最小タップ高さは44pt相当以上",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "44 CSS px（1行）",
      "web-mobile": "44 CSS px",
      ios: "44pt（2行なら56pt）",
      android: "48dp",
    },
    tools: {
      "web-desktop": ["Playwright getBoundingClientRect", "axe target-size"],
      "web-mobile": ["Playwright 390px"],
      ios: ["Accessibility Inspector"],
      android: ["Compose UI Test"],
    },
    rationale:
      "H_row >= 44pt を下回ると走査中の誤タップが増える。パディングと最小高さで共通Rowコンポーネントから保証する。",
    sourceIds: ["wcag-target-size-minimum", "apple-hig-layout", "material-3-lists"],
  },
  {
    id: "list-amount-tabular-nums",
    themeId: "46",
    title: "金額・件数列には tabular-nums と末尾揃えを適用する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["computed style 走査", "design:gate"],
      "web-mobile": ["computed style 走査"],
      ios: ["SwiftLint カスタム（monospacedDigit）"],
      android: ["専用 AmountText 型"],
    },
    rationale:
      "プロポーショナル数字だと桁がずれ比較コストが上がる。font-variant-numeric: tabular-nums で揃える。",
    sourceIds: ["mdn-font-variant-numeric", "apple-hig-typography"],
  },
];
