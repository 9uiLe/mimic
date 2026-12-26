import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "card-ui",
    ja: "カード（Card）",
    en: "Card",
    definition:
      "ひとつの対象に関する画像・見出し・補助情報・操作を、境界と面で区切った容器。一覧で対象ごとの単位として見せる。",
    relatedIds: ["card-anatomy", "list-row", "nested-interactive-elements"],
    themeIds: ["42"],
  },
  {
    id: "card-anatomy",
    ja: "アナトミー（Anatomy）",
    en: "Anatomy",
    definition:
      "カードを Media・Title・Metadata・Action・Container のスロットに分け、順序と役割を固定して読ませる考え方。",
    relatedIds: ["card-ui", "card-aspect-ratio"],
    themeIds: ["42"],
  },
  {
    id: "concentric-corner-radius",
    ja: "同心円状の角丸（Concentric Corner Radius）",
    en: "Concentric corner radius",
    definition:
      "入れ子の角を同じ中心の円弧にそろえる関係。R_outer = R_inner + padding、R_inner = max(0, R_outer − padding)。",
    relatedIds: ["card-anatomy"],
    themeIds: ["42"],
  },
  {
    id: "nested-interactive-elements",
    ja: "入れ子のタップ対象（Nested Interactive Elements）",
    en: "Nested interactive elements",
    definition:
      "押せる要素の中に別の押せる要素がある状態。何が起きるか予測しにくく、読み上げでも衝突しやすい。",
    relatedIds: ["card-ui", "target-size"],
    themeIds: ["42"],
  },
  {
    id: "card-elevation",
    ja: "エレベーション（Elevation）",
    en: "Elevation",
    definition:
      "面が手前にあるように見せる表現。影・背景との明度差・境界線で示し、ダークでは明度差が効きやすい。",
    relatedIds: ["card-ui"],
    themeIds: ["42"],
  },
  {
    id: "list-row",
    ja: "リスト行（List Row）",
    en: "List row",
    definition:
      "同じ構造の項目を縦に並べた行。属性を縦に比べやすく、件数が多い一覧に向く。",
    relatedIds: ["card-ui", "card-anatomy"],
    themeIds: ["42"],
  },
  {
    id: "card-aspect-ratio",
    ja: "縦横比（Aspect Ratio）",
    en: "Aspect ratio",
    definition:
      "画像の幅と高さの比。16:9 や 4:3 にそろえると一覧の高さが揃い、読み飛ばしやすくなる。",
    relatedIds: ["card-anatomy"],
    themeIds: ["42"],
  },
];