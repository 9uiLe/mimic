import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "select-search-threshold",
    themeId: "45",
    title: "選択肢が 10 個を超えるときは検索で絞り込める UI を用意する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["option 数の走査", "combobox role の有無"],
      "web-mobile": ["シート内 search input"],
      ios: ["searchable modifier"],
      android: ["SearchBar + LazyColumn"],
    },
    rationale: "長い一覧の目視スクロールは件数に比例して遅くなる。",
    sourceIds: ["w3c-aria-combobox", "mdn-select-element"],
  },
  {
    id: "multi-select-count-label",
    themeId: "45",
    title: "複数選択の閉じた状態に件数またはチップで選択内容を示す",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["トリガー文言の DOM 検査"],
      "web-mobile": ["チップ要素の有無"],
      ios: ["選択中セクション"],
      android: ["AssistChip 行"],
    },
    rationale: "選んだ項目が見えないと確認と修正ができない。",
    sourceIds: ["wcag-name-role-value", "w3c-aria-combobox"],
  },
];
