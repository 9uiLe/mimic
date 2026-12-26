import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "list-inset-divider-leading",
    themeId: "67",
    title: "リスト区切り線は leading コンテンツの開始位置から始める",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["座標差"],
      "web-mobile": ["Playwright 390px"],
      ios: ["alignmentGuide"],
      android: ["Compose bounds"],
    },
    rationale: "左端まで線が伸びると縦レールが切れ、走査が重く見える。",
    sourceIds: ["mdn-font-variant-numeric"],
  },
  {
    id: "table-header-shadow-scroll",
    themeId: "67",
    title: "表ヘッダーの影は scrollTop > 0 のときだけ",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: { "web-desktop": ["スクロールテスト"], "web-mobile": ["スクロールテスト"] },
    rationale: "先頭で常時濃い線があると装飾に過ぎず、重なり状態を説明できない。",
    sourceIds: ["mdn-font-variant-numeric"],
  },
  {
    id: "row-action-no-reflow",
    themeId: "67",
    title: "行末アクション出現で数値列の x 座標が動かない",
    platforms: ["web-desktop"],
    detect: "possible",
    autofix: "partial",
    tools: { "web-desktop": ["hover 前後 bounding box"] },
    rationale: "桁比較中に列が動くと視線が再定位し、表計算 UI の印象になる。",
    sourceIds: ["wcag-target-size-minimum"],
  },
];
