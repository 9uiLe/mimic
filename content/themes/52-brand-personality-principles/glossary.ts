import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "brand-personality-ux",
    ja: "ブランドパーソナリティ",
    en: "Brand Personality",
    definition:
      "プロダクトが人だったらどんな性格かを、利用の瞬間の感情に応える形で定義したもの。好みの宣言ではなく振る舞いの約束。",
    relatedIds: ["this-not-that-matrix", "personality-tone-spectrum"],
    themeIds: ["52"],
  },
  {
    id: "this-not-that-matrix",
    ja: "This-Not-That マトリクス",
    en: "This-Not-That Matrix",
    definition:
      "「誠実だが、堅苦しくはない」のように採る性格と避ける境界を対で書き、形容詞の解釈の幅を狭める手法。",
    relatedIds: ["brand-personality-ux", "design-principles-product"],
    themeIds: ["52"],
  },
  {
    id: "personality-tone-spectrum",
    ja: "パーソナリティ・スペクトラム",
    en: "Brand Personality Spectrum",
    definition:
      "フォーマルとカジュアル、静かと活発など対立軸上の立ち位置を数値化し、トークンへ写すための4軸モデル。",
    relatedIds: ["brand-personality-ux", "principle-token-mapping"],
    themeIds: ["52"],
  },
  {
    id: "user-emotional-context",
    ja: "利用シーンの感情文脈",
    en: "User Emotional Context",
    definition:
      "その画面を開いた瞬間の感情状態（焦り、疲れ、集中、楽しみなど）。人格は作り手の理想像ではなくここから逆算する。",
    relatedIds: ["brand-personality-ux"],
    themeIds: ["52"],
  },
  {
    id: "design-principles-product",
    ja: "デザイン原則",
    en: "Design Principles",
    definition:
      "ブランド人格を判断ルールに落としたもの。迷ったときに同じ方向へ揃えるための、画面横断の約束。",
    relatedIds: ["this-not-that-matrix", "tone-and-manner-voice"],
    themeIds: ["52"],
  },
  {
    id: "tone-and-manner-voice",
    ja: "トーン＆マナー",
    en: "Tone & Manner",
    definition:
      "人格が言葉に出たときの調子。ボタンやエラーの文言が、見た目の人格と食い違わないかを見る。",
    relatedIds: ["design-principles-product", "principle-token-mapping"],
    themeIds: ["52"],
  },
  {
    id: "principle-token-mapping",
    ja: "トークン翻訳テーブル",
    en: "Principle-to-Token Mapping",
    definition:
      "原則を角丸、彩度、余白、モーション、コピー調子など実装値へ対応させた表。レビューで確かめられる値に落とす。",
    relatedIds: ["personality-tone-spectrum", "design-tokens"],
    themeIds: ["52", "15"],
  },
];
