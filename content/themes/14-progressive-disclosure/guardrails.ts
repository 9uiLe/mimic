import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "primary-filter-surface-small",
    themeId: "14",
    title: "検索・一覧の主要フィルタは最初に 3〜5 項目まで露出し、残りは開示可能な詳細へ",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["初期表示コントロール数の UI テスト", "Storybook snapshot"],
      "web-mobile": ["Playwright 可視コントロール数"],
      ios: ["Preview + UI テスト"],
      android: ["Compose UI Test"],
    },
    rationale: "画面上の入力数は数えられる。何を主要とするかはタスク分析に依存する。",
    sourceIds: ["nng-progressive-disclosure", "nng-heuristics"],
  },
];
