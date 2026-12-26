import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "uxwriting-microcopy",
    ja: "UXライティング / マイクロコピー",
    en: "UX Writing / Microcopy",
    definition:
      "ボタン・ラベル・プレースホルダー・空状態・エラー文など、意思決定と行動を直接導く短い UI テキスト設計。",
    relatedIds: ["uxwriting-action-cta", "uxwriting-voice-tone"],
    themeIds: ["26"],
  },
  {
    id: "uxwriting-error-framework",
    ja: "3要素エラーフレームワーク",
    en: "What / Why / Next Step",
    definition:
      "何が失敗したか・なぜか・次にどうすればよいかを、責めない口調で揃えるエラーライティングの型。",
    relatedIds: ["uxwriting-microcopy", "uxwriting-action-cta"],
    themeIds: ["26"],
  },
  {
    id: "uxwriting-action-cta",
    ja: "行動動詞ラベル",
    en: "Action-oriented CTA",
    definition:
      "「はい / OK」を避け、押したあとの結果が動詞で分かるラベル（例：下書きを削除、編集を続ける）。",
    relatedIds: ["uxwriting-microcopy", "uxwriting-double-negative"],
    themeIds: ["26"],
  },
  {
    id: "uxwriting-voice-tone",
    ja: "ボイス＆トーン",
    en: "Voice & Tone",
    definition:
      "プロダクト固有の人格（Voice）を保ちつつ、状況に応じて温度感（Tone）を調整する文章設計。",
    relatedIds: ["uxwriting-microcopy", "uxwriting-content-design"],
    themeIds: ["26"],
  },
  {
    id: "uxwriting-content-design",
    ja: "コンテンツデザイン / グロッサリー",
    en: "Content Design / Glossary",
    definition:
      "情報構造と用語を一体で設計し、「保存 / ブックマーク / お気に入り」の揺れをなくす領域。",
    relatedIds: ["uxwriting-voice-tone"],
    themeIds: ["26"],
  },
  {
    id: "uxwriting-double-negative",
    ja: "二重否定の回避",
    en: "Avoiding Double Negatives",
    definition:
      "「キャンセルをキャンセルしますか？」のような論理負荷を避け、肯定形の行動選択肢に言い換える原則。",
    relatedIds: ["uxwriting-action-cta"],
    themeIds: ["26"],
  },
] satisfies GlossaryTerm[];
