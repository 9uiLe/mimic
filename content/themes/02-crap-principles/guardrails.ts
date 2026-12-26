import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "crap-spacing-token-scale",
    themeId: "02",
    title: "余白・間隔は許可スケール（4/8/16/24/32px）のトークンのみを使う",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["spacing-check", "Stylelint token rules", "Playwright computed style"],
      "web-mobile": ["spacing-check", "Playwright 390px"],
      ios: ["SwiftLint spacing tokens", "XCUITest layout"],
      android: ["detekt / Lint", "Compose UI Test"],
    },
    rationale:
      "CRAP の近接・整列は、ばらついた px 値よりトークン化された余白の方が反復とグループ化を保ちやすい。スケール外は機械的に検出しトークンへ丸められる。",
    sourceIds: ["material-3-layout", "apple-hig-layout"],
  },
  {
    id: "crap-alignment-baseline-drift",
    themeId: "02",
    title: "読み取りスパイン上の左端・ベースラインの意図しないずれを検出する",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Playwright bounding box 比較", "レイアウト座標スナップショット"],
      "web-mobile": ["Playwright bounding box 比較"],
    },
    rationale:
      "数 px の整列ずれは座標から見つけられる。ただし意図的なインデントまで自動で直すと意味が壊れるため、修正は部分自動に留める。",
    sourceIds: ["nng-visual-hierarchy", "material-3-layout"],
  },
  {
    id: "crap-role-style-repetition",
    themeId: "02",
    title: "同じ役割の入力・ボタン・カードは角丸・枠線・余白まで反復する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["コンポーネント使用解析", "Storybook / DOM スナップショット"],
      "web-mobile": ["コンポーネント使用解析", "Playwright"],
      ios: ["SwiftUI Preview 差分", "XCUITest"],
      android: ["Compose UI Test", "Layout Inspector"],
    },
    rationale:
      "反復はスタイル属性の一致で検知できるが、どの部品が同じ役割かは文脈が必要。統一はデザインシステムのコンポーネントへ寄せる。",
    sourceIds: ["material-3-layout", "wcag-name-role-value"],
  },
];
