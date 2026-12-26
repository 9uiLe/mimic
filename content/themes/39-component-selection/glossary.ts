import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "ui-control-selection",
    ja: "UIコントロール選択",
    en: "UI Control Selection",
    definition:
      "入力や選択の要件に対して、利用者の期待と操作コストに最も合う部品（スイッチ、チェックボックス、ピッカーなど）を選ぶ判断。",
    relatedIds: ["instant-apply-vs-submit", "selection-matrix"],
    themeIds: ["39"],
  },
  {
    id: "instant-apply-vs-submit",
    ja: "即時反映と確定送信",
    en: "Instant Apply vs Explicit Submit",
    definition:
      "操作した瞬間に設定が変わる方式と、保存や送信を押すまで確定しない方式。部品の形はどちらを連想させるかが異なる。",
    relatedIds: ["ui-control-selection"],
    themeIds: ["39"],
  },
  {
    id: "option-count-threshold",
    ja: "排他選択の個数しきい値",
    en: "Option Count Threshold",
    definition:
      "排他選択で選択肢の数に応じて部品を変える目安。おおむね2〜4個はセグメント、6個以上は畳んだピッカーやシート。",
    relatedIds: ["segmented-control", "modal-sheet-disclosure"],
    themeIds: ["39"],
  },
  {
    id: "segmented-control",
    ja: "セグメントコントロール",
    en: "Segmented Control",
    definition: "少数の排他的な選択肢を横一列に並べ、すべてを見せたまま切り替える部品。",
    relatedIds: ["option-count-threshold"],
    themeIds: ["39"],
  },
  {
    id: "modal-sheet-disclosure",
    ja: "モーダル・シート・インライン展開",
    en: "Modal vs Sheet vs Disclosure",
    definition:
      "選択肢や補足をどこに出すかの分類。モーダルは流れを止め、シートは文脈を残し、インラインは同じ画面内で領域を広げる。",
    relatedIds: ["option-count-threshold"],
    themeIds: ["39"],
  },
  {
    id: "selection-matrix",
    ja: "ディシジョンマトリクス（選択）",
    en: "Selection Matrix",
    definition:
      "反映タイミング・選択数・選択肢の数などの性質と推奨コントロールを一覧にした表。レビューで根拠を示すために使う。",
    relatedIds: ["ui-control-selection"],
    themeIds: ["39"],
  },
];
