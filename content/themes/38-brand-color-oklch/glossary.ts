import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "brand-color-system",
    ja: "ブランドカラーシステム",
    en: "Brand Color System",
    definition:
      "ブランドを表す色を、ひとつの値ではなく明度の段階・用途ごとの役割・ライト／ダークの対応まで含めて定義した体系。画面では役割名のトークンを通して使う。",
    relatedIds: ["tonal-scale", "tinted-neutrals", "rule-60-30-10"],
    themeIds: ["38"],
  },
  {
    id: "rule-60-30-10",
    ja: "60-30-10 ルール",
    en: "60-30-10 Color Ratio",
    definition:
      "面積の約60%を基調色、約30%を補助色、約10%を強調色に配分する配色比率の目安。UI では土台・カードなどの面・主要な行動の強調に対応させる。",
    relatedIds: ["brand-color-system", "tinted-neutrals"],
    themeIds: ["38"],
  },
  {
    id: "tonal-scale",
    ja: "トーナルスケール（50–950）",
    en: "Tonal Scale",
    definition:
      "ひとつの色相について、明るい 50 から暗い 950 まで段階的に並べた色の列。背景・境界・ボタン・文字など用途ごとに適切な段階を選ぶ。",
    relatedIds: ["oklch", "brand-color-system"],
    themeIds: ["38"],
  },
  {
    id: "oklch",
    ja: "OKLCH（知覚均等色空間）",
    en: "OKLCH",
    definition:
      "明度 L・彩度 C・色相 H で色を表す知覚に近い色空間。色相を変えても明るさの印象が揃いやすく、段階的なスケールや color-mix に向く。",
    relatedIds: ["tonal-scale", "tinted-neutrals"],
    themeIds: ["38", "51"],
  },
  {
    id: "tinted-neutrals",
    ja: "ティント・ニュートラル",
    en: "Tinted Neutrals",
    definition:
      "純粋なグレーではなくブランド色をわずかに混ぜた背景や面の色。無彩色より統一感が出て、ブランドの印象がさりげなく伝わる。",
    relatedIds: ["rule-60-30-10", "brand-color-system"],
    themeIds: ["38"],
  },
  {
    id: "color-harmony",
    ja: "カラーハーモニーとセマンティック分離",
    en: "Color Harmony & Semantic Separation",
    definition:
      "単色・類似色・補色など色相の関係による調和の型。ブランド色とエラー・成功など状態色を別役割として管理し、意味の衝突を防ぐ。",
    relatedIds: ["brand-color-system", "semantic-color-collision"],
    themeIds: ["38", "51"],
  },
];
