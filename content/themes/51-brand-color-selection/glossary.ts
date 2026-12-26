import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "brand-color-selection",
    ja: "ブランドカラーの選定",
    en: "Brand Color Selection",
    definition:
      "パレットを組む前に、ブランドを代表する1色の色相・明度・彩度を決めること。好みではなく人格・競合・UI実用性の順に通す意思決定。",
    relatedIds: ["brand-personality", "ui-practicality-gate", "oklch-calibration"],
    themeIds: ["51"],
  },
  {
    id: "brand-personality",
    ja: "ブランドパーソナリティ",
    en: "Brand Personality",
    definition:
      "プロダクトが人だったらどんな性格かを形容詞で表したもの。色を見る前に3語へ絞ると候補の色相を言葉で説明できる。",
    relatedIds: ["brand-color-selection", "competitor-color-audit"],
    themeIds: ["51"],
  },
  {
    id: "competitor-color-audit",
    ja: "競合カラー監査",
    en: "Competitor Color Audit",
    definition:
      "同カテゴリの競合のメインカラーを並べ、どの色相が混みどこが空いているかを見る作業。同系に乗るか空白で差別化するかの材料になる。",
    relatedIds: ["brand-personality", "brand-color-selection"],
    themeIds: ["51"],
  },
  {
    id: "semantic-color-collision",
    ja: "セマンティック衝突",
    en: "Semantic Color Collision",
    definition:
      "ブランド色がエラー・警告・成功と近すぎて、状態の意味と主要な操作が区別できなくなること。",
    relatedIds: ["ui-practicality-gate", "color-harmony"],
    themeIds: ["51", "38"],
  },
  {
    id: "ui-practicality-gate",
    ja: "UI実用性テスト",
    en: "UI Practicality Gate",
    definition:
      "候補色をボタン・状態表示・ライト／ダークの面・アプリアイコンに当て、使えない候補を落とす関門。",
    relatedIds: ["semantic-color-collision", "oklch-calibration"],
    themeIds: ["51"],
  },
  {
    id: "oklch-calibration",
    ja: "OKLCH 明度・彩度キャリブレーション",
    en: "OKLCH L/C Calibration",
    definition:
      "色相を決めたあと OKLCH で明度 L と彩度 C を調整し、純色の刺激を抑えて UI で破綻しにくくすること。",
    relatedIds: ["oklch", "ui-practicality-gate"],
    themeIds: ["51"],
  },
  {
    id: "color-psychology-cultural",
    ja: "色彩心理と文化的文脈",
    en: "Color Psychology & Cultural Context",
    definition:
      "色が呼び起こす印象と文化・場面による意味の違い。対応表だけで決めず、使う人と場面を確認する。",
    relatedIds: ["brand-personality", "competitor-color-audit"],
    themeIds: ["51"],
  },
];
