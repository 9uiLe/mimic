import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "menu-viewport-overflow",
    themeId: "69",
    title: "開いたメニューがビューポートからはみ出さない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: { "web-desktop": ["Playwright bounds"], "web-mobile": ["Playwright 390px"] },
    rationale: "端で欠けた項目は選べず、配置の失敗が操作の失敗になる。",
    sourceIds: ["floating-ui"],
  },
  {
    id: "menu-exit-faster-than-enter",
    themeId: "69",
    title: "メニュー閉じる時間は開くより短い",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    threshold: { "web-desktop": "t_exit ≤ 0.7 × t_enter", "web-mobile": "t_exit ≤ 0.7 × t_enter" },
    tools: { "web-desktop": ["CSS transition 比較"], "web-mobile": ["Playwright"] },
    rationale: "中央から同速で出入りすると、どのボタンから開いたか分からない。",
    sourceIds: ["mdn-css-anchor-positioning"],
  },
  {
    id: "menu-focus-restoration",
    themeId: "69",
    title: "Esc 後にフォーカスがトリガーへ戻る",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["キーボード操作テスト"],
      "web-mobile": ["外付けキーボード"],
      ios: ["VoiceOver フォーカス戻り"],
      android: ["TalkBack フォーカス戻り"],
    },
    rationale: "閉じたあと操作位置を探し直すと、メニュー操作が途切れる。",
    sourceIds: ["wai-aria-menu"],
  },
];
