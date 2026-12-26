import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "select-control",
    ja: "セレクト（Select）",
    en: "Select",
    definition: "閉じた状態では選んだ値を表示し、開くと一覧を出す部品。Web の select が代表例。",
    relatedIds: ["picker-ui", "combobox"],
    themeIds: ["45"],
  },
  {
    id: "picker-ui",
    ja: "ピッカー（Picker）",
    en: "Picker",
    definition: "選択肢から値を選ぶ部品の総称。ホイール型・メニュー型・一覧遷移型などがある。",
    relatedIds: ["select-control", "searchable-selection-sheet"],
    themeIds: ["45"],
  },
  {
    id: "combobox",
    ja: "コンボボックス（Combobox）",
    en: "Combobox",
    definition: "文字入力で選択肢を絞り込み、一覧から選ぶ部品。件数が多いときに探す手間を減らす。",
    relatedIds: ["incremental-search", "select-control"],
    themeIds: ["45"],
  },
  {
    id: "searchable-selection-sheet",
    ja: "検索可能な選択シート",
    en: "Searchable selection sheet",
    definition: "画面下のシートに検索欄と一覧を置き、長い一覧から選ばせるモバイル向けの形。",
    relatedIds: ["picker-ui", "multi-select-chips"],
    themeIds: ["45"],
  },
  {
    id: "multi-select-chips",
    ja: "複数選択とチップ（Chip / Token）",
    en: "Multi-select chips",
    definition: "複数項目を選び、外せるチップとして閉じた状態にも示す表示方法。",
    relatedIds: ["searchable-selection-sheet"],
    themeIds: ["45"],
  },
  {
    id: "incremental-search",
    ja: "インクリメンタルサーチ（Typeahead）",
    en: "Incremental search",
    definition: "入力のたびに一致する候補を絞り込む検索。表記・読み・別名を正規化して一致させる。",
    relatedIds: ["combobox"],
    themeIds: ["45"],
  },
];
