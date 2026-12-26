import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "slider-hit-target-min-44",
    themeId: "61",
    title: "スライダー操作領域は見た目ツマミより広く、高さ 44pt 以上を確保する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["design:gate", "Playwright box model"],
      "web-mobile": ["design:gate 390px"],
      ios: ["UIView ヒット拡張"],
      android: ["48dp touch target"],
    },
    rationale:
      "細いトラックだけではファットフィンガーで掴めない。透明オーバーレイや −/＋で精度を補う。",
    sourceIds: ["wcag-target-size-minimum", "w3c-aria-slider"],
  },
  {
    id: "slider-value-exposed",
    themeId: "61",
    title: "スライダーの現在値は画面と支援技術に公開し、等幅数字で揺れない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["axe", "typography-check"],
      "web-mobile": ["tabular-nums lint"],
    },
    rationale:
      "aria-valuenow / aria-valuetext と tabular-nums が欠けると操作確認と読み上げが破綻する。",
    sourceIds: ["wcag-name-role-value", "w3c-aria-slider"],
  },
];
