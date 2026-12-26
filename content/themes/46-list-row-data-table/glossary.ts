import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "list-row-anatomy",
    ja: "リスト行の3スロット構造（Leading / Content / Trailing）",
    en: "List row anatomy",
    definition:
      "先頭のアンカー、中央の1〜3行テキスト階層、末尾の数値・遷移サインで構成する一覧行の標準レイアウト。",
    relatedIds: ["inset-hairline-divider", "disclosure-indicator"],
    themeIds: ["46"],
  },
  {
    id: "inset-hairline-divider",
    ja: "インセットヘアライン区切り線",
    en: "Inset hairline divider",
    definition:
      "テキスト開始位置に揃えて引く極細の区切り線。アイコン列を一本の視覚レールとして認識させる。",
    relatedIds: ["list-row-anatomy"],
    themeIds: ["46"],
  },
  {
    id: "disclosure-indicator",
    ja: "ディスクロージャインジケータ（›）",
    en: "Disclosure indicator",
    definition:
      "行タップで詳細へドリルダウンすることを示す末尾の山括弧。選択行や破壊的操作には付けない。",
    relatedIds: ["list-row-anatomy"],
    themeIds: ["46"],
  },
  {
    id: "tabular-figures",
    ja: "等幅数字（tabular-nums）",
    en: "Tabular figures",
    definition: "数字0〜9の幅を均一にし、金額・件数を縦に並べたとき桁位置を揃えるフォント機能。",
    relatedIds: ["list-row-anatomy"],
    themeIds: ["46"],
  },
  {
    id: "responsive-table-reflow",
    ja: "テーブルのリフロー（Card / KV）",
    en: "Responsive table reflow",
    definition:
      "最小幅の合計がビューポートを下回ったとき、表から1レコード1カードのKey-Value表現へ構造を切り替える手法。",
    relatedIds: ["list-row-anatomy", "tabular-figures"],
    themeIds: ["46"],
  },
];
