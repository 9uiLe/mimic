export const terms = [
  {
    id: "faceted-search",
    ja: "ファセット検索",
    en: "Faceted Search",
    definition:
      "カテゴリ・価格帯・エリアなど複数の独立した属性（ファセット）を組み合わせて段階的に絞り込む検索方式。",
    relatedIds: ["active-filter-chips", "facet-counts"],
    themeIds: ["29"],
  },
  {
    id: "active-filter-chips",
    ja: "アクティブフィルターチップ",
    en: "Active Filter Chips",
    definition:
      "現在適用されている条件を × 付きチップで一覧上部に並べ、状態の確認と 1 タップ解除を両立する UI パターン。",
    relatedIds: ["faceted-search", "zero-results-recovery"],
    themeIds: ["29"],
  },
  {
    id: "zero-results-recovery",
    ja: "ゼロ件回復設計",
    en: "Zero-Results Recovery",
    definition:
      "0 件表示を行き止まりにせず、条件緩和・表記揺れ補正・関連結果の提示で探索を継続させる検索 UX の設計。",
    relatedIds: ["active-filter-chips", "facet-counts"],
    themeIds: ["29"],
  },
  {
    id: "facet-counts",
    ja: "ヒット件数プレビュー",
    en: "Facet Counts",
    definition:
      "絞り込みシートで「適用」前に「この条件で N 件」とリアルタイム表示し、適用後の空振り 0 件を防ぐ仕組み。",
    relatedIds: ["faceted-search", "zero-results-recovery"],
    themeIds: ["29"],
  },
  {
    id: "autosuggest-recent-queries",
    ja: "オートサジェストと検索履歴",
    en: "Autosuggest & Recent Queries",
    definition: "モバイルでの入力コストを下げ、正しい語彙へ導く候補提示と直近クエリの再実行導線。",
    relatedIds: ["faceted-search", "filter-vs-sort"],
    themeIds: ["29"],
  },
  {
    id: "filter-vs-sort",
    ja: "絞り込みと並び替えの分離",
    en: "Filter vs Sort",
    definition:
      "件数を減らす Filter と順序だけ変える Sort を UI とメンタルモデルで分け、結果を予測しやすくする設計。",
    relatedIds: ["faceted-search", "facet-counts"],
    themeIds: ["29"],
  },
];
