import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "color-system",
    ja: "色彩設計",
    en: "Color System",
    definition: "色を役割ごとに名前付きトークンとして体系化し、意味と面積配分を守る設計。",
    relatedIds: ["semantic-color", "sixty-thirty-ten"],
    themeIds: ["05"],
  },
  {
    id: "sixty-thirty-ten",
    ja: "60-30-10の法則",
    en: "60-30-10 Rule",
    definition: "ベース約60%、サブ約30%、アクセント約10%の面積配分の目安。",
    relatedIds: ["color-system"],
    themeIds: ["05"],
  },
  {
    id: "semantic-color",
    ja: "セマンティックカラー",
    en: "Semantic Color",
    definition: "成功・警告・エラーなど意味で呼び出す色。装飾色と役割を分離する。",
    relatedIds: ["color-system", "use-of-color"],
    themeIds: ["05"],
  },
  {
    id: "use-of-color",
    ja: "色だけに依存しない",
    en: "Use of Color",
    definition: "WCAG 1.4.1。情報を色だけで伝えず、アイコンや文言でも伝える。",
    relatedIds: ["semantic-color"],
    themeIds: ["05", "17"],
  },
  {
    id: "color-vision-deficiency",
    ja: "色覚多様性",
    en: "Color Vision Deficiency",
    definition: "特定の色の組み合わせが見分けにくい特性。冗長な手がかりが必要。",
    relatedIds: ["use-of-color"],
    themeIds: ["05"],
  },
  {
    id: "dark-mode",
    ja: "ダークモード対応",
    en: "Dark Mode",
    definition: "明暗両テーマで意味とコントラストを保つ配色設計。",
    relatedIds: ["color-system"],
    themeIds: ["05"],
  },
];
