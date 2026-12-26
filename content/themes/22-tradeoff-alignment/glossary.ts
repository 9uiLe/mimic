import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "design-decision-record",
    ja: "設計判断記録（DDR）",
    en: "Design Decision Record",
    definition: "目的・制約・比較案・捨てたもの・撤回条件を残す軽量ドキュメント。",
    relatedIds: ["design-tradeoff", "reversal-criteria"],
    themeIds: ["22"],
  },
  {
    id: "design-tradeoff",
    ja: "デザイントレードオフ",
    en: "Design Trade-off",
    definition: "ある価値を上げると別の価値が下がる二律背反の設計判断。",
    relatedIds: ["design-decision-record"],
    themeIds: ["22"],
  },
  {
    id: "hippo",
    ja: "HiPPO",
    en: "Highest Paid Person's Opinion",
    definition: "根拠より発言力の強い人の主観が採用されてしまう現象。",
    relatedIds: ["design-tradeoff"],
    themeIds: ["22"],
  },
  {
    id: "one-way-door",
    ja: "不可逆・可逆な決定",
    en: "One-Way / Two-Way Door",
    definition: "やり直しやすい決定は素早く試し、構造変更には深い合意を割く判断軸。",
    relatedIds: ["design-decision-record"],
    themeIds: ["22"],
  },
  {
    id: "reversal-criteria",
    ja: "撤回条件",
    en: "Reversal Criteria",
    definition: "どの指標がどうなったら判断を覆すかを事前に決めるルール。",
    relatedIds: ["design-decision-record"],
    themeIds: ["22"],
  },
] satisfies GlossaryTerm[];
