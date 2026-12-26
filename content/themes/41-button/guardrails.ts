import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "button-min-hit-44",
    themeId: "41",
    title: "ボタンの当たり判定は 44pt / 48dp 相当以上を満たす",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "44 CSS px（実務目安）",
      "web-mobile": "44 CSS px",
      ios: "44×44 pt",
      android: "48×48 dp",
    },
    tools: {
      "web-desktop": ["axe-core target-size", "Playwright getBoundingClientRect"],
      "web-mobile": ["axe-core target-size", "Playwright 390px"],
      ios: ["Accessibility Inspector frame"],
      android: ["Compose UI Test semantics bounds"],
    },
    rationale:
      "H_hit = max(44, H_visual) を満たさないと押し損ねと誤タップが増える。min-height / padding で広げられる。",
    sourceIds: ["wcag-target-size-minimum", "apple-hig-buttons", "material-3-buttons"],
  },
  {
    id: "button-single-primary",
    themeId: "41",
    title: "同一操作グループの塗りつぶし Primary はひとつまで",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["デモ DOM 走査", "レビュー"],
      "web-mobile": ["デモ DOM 走査"],
      ios: ["SwiftUI プレビュー", "レビュー"],
      android: ["Compose レビュー"],
    },
    rationale: "複数 Primary は視線を分散し迷いを生む。どれを残すかは画面目的による。",
    sourceIds: ["material-3-buttons", "apple-hig-buttons"],
  },
];
