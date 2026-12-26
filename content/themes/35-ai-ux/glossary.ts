import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "probabilistic-interface",
    ja: "確率的UI",
    en: "Probabilistic Interface",
    definition:
      "同じ操作でも結果が毎回同じとは限らないUI。生成AIの出力のように、正しさが保証されない候補を扱う。",
    relatedIds: ["trust-calibration", "correctability", "human-in-the-loop"],
    themeIds: ["35"],
  },
  {
    id: "hallucination",
    ja: "ハルシネーション",
    en: "Hallucination",
    definition:
      "AIが事実ではない内容をもっともらしく生成すること。文体が自然なほど見抜きにくくなる。",
    relatedIds: ["source-attribution", "trust-calibration"],
    themeIds: ["35"],
  },
  {
    id: "source-attribution",
    ja: "出典の提示",
    en: "Source Attribution / Grounding",
    definition: "出力の根拠となった文書やデータを示し、利用者が自分で確かめられるようにすること。",
    relatedIds: ["hallucination", "trust-calibration"],
    themeIds: ["35"],
  },
  {
    id: "trust-calibration",
    ja: "信頼のキャリブレーション",
    en: "Trust Calibration",
    definition:
      "利用者の信頼をAIの実際の精度に合わせること。過信と不信の両方を避ける。",
    relatedIds: ["probabilistic-interface", "hallucination"],
    themeIds: ["35"],
  },
  {
    id: "human-in-the-loop",
    ja: "ヒューマン・イン・ザ・ループ",
    en: "Human-in-the-loop",
    definition:
      "AIが提案し、人が確認・修正・承認する流れ。影響の大きい操作ほど人の承認を挟む。",
    relatedIds: ["correctability", "probabilistic-interface"],
    themeIds: ["35"],
  },
  {
    id: "ai-streaming-state",
    ja: "ストリーミングと生成状態の表示",
    en: "Streaming & Generation State",
    definition:
      "出力を少しずつ示し処理中であることを伝える方法。待ち時間の不安を減らし途中停止も可能にする。",
    relatedIds: ["probabilistic-interface", "correctability"],
    themeIds: ["35"],
  },
  {
    id: "correctability",
    ja: "修正可能性",
    en: "Correctability",
    definition:
      "AIの出力を、編集・部分的なやり直し・取り消しによって直せる性質。",
    relatedIds: ["human-in-the-loop", "ai-streaming-state"],
    themeIds: ["35"],
  },
];