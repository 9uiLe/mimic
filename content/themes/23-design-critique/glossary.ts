import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "design-critique",
    ja: "デザイン批評",
    en: "Design Critique",
    definition: "好みではなく目的と制約に対して UI が機能しているかを検証する構造化レビュー。",
    relatedIds: ["prescriptive-feedback", "sbi-model"],
    themeIds: ["23"],
  },
  {
    id: "prescriptive-feedback",
    ja: "処方箋フィードバック",
    en: "Prescriptive Feedback",
    definition: "課題を言わず解決策だけを直接指示してしまうアンチパターン。",
    relatedIds: ["design-critique"],
    themeIds: ["23"],
  },
  {
    id: "framing-context",
    ja: "フレーミング",
    en: "Framing / Context Setting",
    definition: "批評前に段階・欲しいフィードバック・制約を宣言し議論の範囲を決めること。",
    relatedIds: ["design-critique"],
    themeIds: ["23"],
  },
  {
    id: "sbi-model",
    ja: "SBIモデル",
    en: "Situation-Behavior-Impact",
    definition: "状況・観察された振る舞い・影響の3点でフィードバックを構造化する枠組み。",
    relatedIds: ["design-critique"],
    themeIds: ["23"],
  },
  {
    id: "not-your-design",
    ja: "人格と作品の分離",
    en: "You Are Not Your Design",
    definition: "人ではなく画面要素が目標に与える影響について話す批評の原則。",
    relatedIds: ["design-critique"],
    themeIds: ["23"],
  },
] satisfies GlossaryTerm[];
