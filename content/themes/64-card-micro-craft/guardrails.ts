import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "card-inner-radius-formula",
    themeId: "64",
    title: "内側メディア角丸は R_inner = max(0, R_outer − padding)",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "±1px 許容",
      "web-mobile": "±1px 許容",
    },
    tools: {
      "web-desktop": ["computed border-radius", "spacing-check"],
      "web-mobile": ["Playwright 390px"],
      ios: ["ContainerRelativeShape"],
      android: ["Shape with inner padding"],
    },
    rationale: "内外同じ半径だと四隅が膨らんで見える。",
    sourceIds: ["material-3-cards", "apple-hig-layout"],
  },
  {
    id: "card-single-stretched-target",
    themeId: "64",
    title: "カードの主操作は Stretched Link ひとつ、入れ子 interactive を置かない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["axe nested-interactive", "DOM 走査"],
      "web-mobile": ["axe nested-interactive"],
    },
    rationale: "複数タップ対象は誤操作とフォーカス順を壊す。",
    sourceIds: ["css-stretched-link", "wcag-target-size-minimum"],
  },
  {
    id: "card-grid-aspect-reserved",
    themeId: "64",
    title: "カードメディアは aspect-ratio で高さを予約する",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Lighthouse CLS", "design:gate"],
      "web-mobile": ["Playwright CLS デモ"],
    },
    rationale: "高さ未予約はグリッドのガタつきと誤タップを招く。",
    sourceIds: ["web-vitals-cls", "material-3-cards"],
  },
];
