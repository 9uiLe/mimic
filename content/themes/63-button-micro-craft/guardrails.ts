import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "button-width-locked-loading",
    themeId: "63",
    title: "Loading 中のボタン幅は idle 時と同じ min-width を保持する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "Δwidth ≤ 1px",
      "web-mobile": "Δwidth ≤ 1px",
    },
    tools: {
      "web-desktop": ["Playwright 状態別 bounding box", "スナップショット"],
      "web-mobile": ["Playwright 390px"],
      ios: ["GeometryReader 幅記録", "Preview"],
      android: ["onSizeChanged + UI Test"],
    },
    rationale:
      "W_loading = W_idle を満たさないと隣接 UI が横に動き、二重送信の誤タップを誘発する。",
    sourceIds: ["material-3-button-spec", "wcag-target-size-minimum"],
  },
  {
    id: "button-hit-slop-min-44",
    themeId: "63",
    title: "視覚が小さくてもヒット領域は 44pt / 48dp 相当以上",
    platforms: ["web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-mobile": "44×44 CSS px（透明 padding 可）",
      ios: "44×44 pt",
      android: "48×48 dp",
    },
    tools: {
      "web-mobile": ["axe-core target-size", "Playwright hit area overlay"],
      ios: ["contentShape", "Accessibility Inspector"],
      android: ["minimumTouchTargetSize", "Accessibility Scanner"],
    },
    rationale: "ヒットスロップで H_hit = max(44, H_visual) を満たし、見た目の密度は保つ。",
    sourceIds: ["wcag-target-size-minimum", "apple-hig-buttons"],
  },
  {
    id: "button-focus-visible-dual",
    themeId: "63",
    title: "キーボードフォーカスは :focus-visible で二重リング（内枠＋外アウトライン）",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Playwright Tab 走査", "axe focus-visible"],
      "web-mobile": ["キーボード接続時の Tab 検査"],
    },
    rationale: "マウスクリックでは太枠を出さず、キーボードだけ位置が分かるようにする。",
    sourceIds: ["mdn-focus-visible", "wcag-focus-visible"],
  },
];
