import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "filter-input-chip",
    ja: "チップ（インタラクティブ）",
    en: "Filter / input chip",
    definition: "タップで ON/OFF や削除を行う操作可能なピル形状の部品。",
    relatedIds: ["status-tag-lozenge"],
    themeIds: ["50"],
  },
  {
    id: "status-tag-lozenge",
    ja: "タグ / ロゼンジ（静的）",
    en: "Status tag",
    definition: "承認済みなど読み取り専用の属性ラベル。Chip と誤認されない小角丸と薄塗り。",
    relatedIds: ["filter-input-chip", "signifier-collision"],
    themeIds: ["50"],
  },
  {
    id: "numeric-dot-badge",
    ja: "数値バッジとドットバッジ",
    en: "Numeric vs dot badge",
    definition: "件数に意味があるとき数値（99+上限）、新着のみなら8ptドット。",
    relatedIds: ["filter-input-chip"],
    themeIds: ["50"],
  },
  {
    id: "tooltip-toggletip",
    ja: "ツールチップとトグルチップ",
    en: "Tooltip vs toggletip",
    definition: "短い補助ラベル vs タップ開閉のポップオーバー。重要情報は後者またはインライン。",
    relatedIds: ["signifier-collision"],
    themeIds: ["50"],
  },
  {
    id: "signifier-collision",
    ja: "シグニファイアの衝突",
    en: "Signifier collision",
    definition: "押せない Tag を Chip と同じ見た目にし無駄タップを誘発する偽アフォーダンス。",
    relatedIds: ["status-tag-lozenge", "filter-input-chip"],
    themeIds: ["50"],
  },
];
