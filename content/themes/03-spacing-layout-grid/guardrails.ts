import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "spacing-allowed-scale-only",
    themeId: "03",
    title: "padding / margin / gap は 0 または 4・8・16・24・32px トークンのみ",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["spacing-check", "Stylelint"],
      "web-mobile": ["spacing-check", "Playwright"],
      ios: ["SwiftLint", "XCUITest"],
      android: ["detekt", "Compose UI Test"],
    },
    rationale:
      "8ポイントグリッドと proximity の段階は同一スケールで検査できる。スケール外の値はトークンへスナップ可能。",
    sourceIds: ["material-3-layout", "apple-hig-layout"],
  },
  {
    id: "spacing-sibling-gap-consistency",
    themeId: "03",
    title: "同一リスト内の兄弟要素の間隔（gap）を揃える",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["Playwright 兄弟 gap 比較", "spacing-check"],
      "web-mobile": ["Playwright 兄弟 gap 比較"],
      ios: ["XCUITest", "Preview スナップショット"],
      android: ["Compose UI Test"],
    },
    rationale:
      "ばらついた行間隔はスクロール中のグループ知覚を壊す。測定とトークンへの統一は自動化しやすい。",
    sourceIds: ["nng-visual-hierarchy", "material-3-layout"],
  },
  {
    id: "spacing-inner-narrower-than-outer",
    themeId: "03",
    title: "ネストしたグループでは内側の余白が外側より広くならない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["グループ注釈付き DOM スナップショット", "spacing-check"],
      "web-mobile": ["Playwright 入れ子 inset 計測"],
    },
    rationale:
      "内側 > 外側は proximity の逆転を示すが、どの枠が同一グループかの解釈が必要なため検知は部分自動。",
    sourceIds: ["wcag-reflow", "material-3-layout"],
  },
];
