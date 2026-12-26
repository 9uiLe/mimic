import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "typography",
    ja: "タイポグラフィ",
    en: "Typography",
    definition: "文字サイズ・行間・字間・ウェイトで読みやすさと役割を設計する技術。",
    relatedIds: ["line-height", "letter-spacing", "tabular-figures", "dynamic-type"],
    themeIds: ["04"],
  },
  {
    id: "line-height",
    ja: "行間",
    en: "Line Height",
    definition: "行と行の間隔。日本語本文では文字サイズの1.6〜1.8倍が読みやすい目安。",
    relatedIds: ["typography", "readability"],
    themeIds: ["04"],
  },
  {
    id: "letter-spacing",
    ja: "字間",
    en: "Letter Spacing",
    definition: "文字と文字の間隔。漢字の判読性と単語のまとまりに影響する。",
    relatedIds: ["typography"],
    themeIds: ["04"],
  },
  {
    id: "readability",
    ja: "可読性",
    en: "Readability",
    definition: "文章として読み進めやすい度合い。行長・行間・コントラストと組み合わさる。",
    relatedIds: ["line-height", "measure"],
    themeIds: ["04"],
  },
  {
    id: "tabular-figures",
    ja: "等幅数字",
    en: "Tabular Figures",
    definition: "桁幅を揃えた数字字形。価格や数量の縦比較をしやすくする。",
    relatedIds: ["typography"],
    themeIds: ["04"],
  },
  {
    id: "measure",
    ja: "1行の文字数",
    en: "Measure / Line Length",
    definition: "1行に並ぶ文字数。長すぎると次行の先頭を探す負荷が増える。",
    relatedIds: ["readability"],
    themeIds: ["04"],
  },
];
