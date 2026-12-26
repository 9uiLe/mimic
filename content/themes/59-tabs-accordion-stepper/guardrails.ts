import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "tabs-no-wrap-adaptive-scroll",
    themeId: "59",
    title: "タブは2段折り返し禁止。幅と個数に応じて等幅固定か横スクロールへ自動切替",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["tablist 子要素 top 一致検査", "flex-wrap: nowrap"],
      "web-mobile": ["Playwright 390px 高さ計測"],
      ios: ["AdaptiveTabs GeometryReader"],
      android: ["ScrollableTabRow 監査"],
    },
    rationale:
      "2段折り返しは見出しと本文の空間対応を壊す。H_hit>=44、W_minTab>=72 で fixed vs scrollable を決める。",
    sourceIds: ["wai-aria-tabs-pattern", "wcag-target-size-minimum", "material-3-tabs"],
  },
  {
    id: "accordion-row-hit-multi-expand",
    themeId: "59",
    title: "アコーディオンは行全体 44pt 以上のタップ領域と複数同時展開（Set 状態）を基本とする",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["aria-expanded lint", "design:gate"],
      "web-mobile": ["トリガー高さ計測"],
      ios: ["DisclosureGroup 行高"],
      android: ["AnimatedVisibility + 行 minHeight"],
    },
    rationale:
      "アイコンのみの小ボタンは押しにくく、排他展開は比較閲覧時に画面ジャンプを招く。",
    sourceIds: ["wai-aria-disclosure-pattern", "wcag-target-size-minimum"],
  },
];