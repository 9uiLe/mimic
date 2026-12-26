import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "modal-exit-faster-than-enter",
    themeId: "66",
    title: "モーダル／シートの閉じる時間は開く時間より短い",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: { "web-desktop": "t_exit ≤ 0.7 × t_enter", "web-mobile": "t_exit ≤ 0.7 × t_enter" },
    tools: {
      "web-desktop": ["CSS transition 比較"],
      "web-mobile": ["Playwright"],
      ios: ["Instruments / Preview 時間比"],
      android: ["Animation 時間計測"],
    },
    rationale: "閉じが遅いと操作が終わった感じが遅れ、次の操作へ戻りにくい。",
    sourceIds: ["mdn-scrollbar-gutter"],
  },
  {
    id: "modal-scrollbar-gutter",
    themeId: "66",
    title: "ダイアログ表示中の背景横ズレを scrollbar-gutter で防ぐ",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: { "web-desktop": ["静的 CSS", "開閉時 shift px"], "web-mobile": ["shift 計測"] },
    rationale: "スクロールバー消失による 15px 前後のジャンプは開いた瞬間のガタつきになる。",
    sourceIds: ["mdn-scrollbar-gutter"],
  },
  {
    id: "sheet-grabber-44",
    themeId: "66",
    title: "ボトムシートのドラッグハンドル当たり高さは 44px 以上",
    platforms: ["web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: { "web-mobile": ["Playwright bounds"], ios: ["Inspector"], android: ["UI Test"] },
    rationale: "見た目の細いバーだけではつかめず、閉じ操作が不安定になる。",
    sourceIds: ["wcag-target-size-minimum", "apple-hig-modality"],
  },
];
