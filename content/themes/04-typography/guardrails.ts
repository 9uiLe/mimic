import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "typography-token-font-sizes",
    themeId: "04",
    title: "タイポグラフィは定義済みスケールのフォントサイズトークンのみを使う",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["typography-check", "Stylelint"],
      "web-mobile": ["typography-check", "Playwright computed style"],
      ios: ["SwiftLint typography", "Xcode Dynamic Type preview"],
      android: ["Android Lint", "Compose UI Test"],
    },
    rationale:
      "定義外サイズは静的解析と描画後計測で拾える。トークンへ寄せることで階層と可読性の反復を保つ。",
    sourceIds: ["wcag-resize-text", "material-3", "apple-hig-typography"],
  },
  {
    id: "typography-body-line-height-floor",
    themeId: "04",
    title: "本文の行間（line-height）は可読性の下限を下回らない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "line-height 1.4 以上を目安（本文）",
      "web-mobile": "line-height 1.4 以上を目安（本文）",
      ios: "Dynamic Type と組み合わせた最小行高",
      android: "Material line height トークン準拠",
    },
    tools: {
      "web-desktop": ["typography-check", "computed style"],
      "web-mobile": ["typography-check"],
      ios: ["Accessibility Inspector", "Preview スナップショット"],
      android: ["Compose UI Test"],
    },
    rationale:
      "行間不足は計算で検出できる。自動増やしはレイアウトはみ出しを招くため部分自動に留める。",
    sourceIds: ["nng-visual-hierarchy", "wcag-resize-text"],
  },
  {
    id: "typography-tabular-figures-numeric",
    themeId: "04",
    title: "価格・数量など縦比較する数字列に tabular figures を使う",
    platforms: ["web-desktop", "web-mobile"],
    detect: "partial",
    autofix: "possible",
    tools: {
      "web-desktop": ["font-variant-numeric 検査", "typography-check"],
      "web-mobile": ["font-variant-numeric 検査"],
    },
    rationale:
      "役割が数値列と分かれば tabular-nums の有無は検査できる。どの列が比較対象かは文脈判断が必要。",
    sourceIds: ["material-3", "apple-hig-typography"],
  },
];
