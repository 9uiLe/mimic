import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "heart-framework",
    ja: "HEARTフレームワーク",
    en: "HEART Framework",
    definition:
      "Happiness・Engagement・Adoption・Retention・Task Success の5軸で UX を測る枠組み。",
    relatedIds: ["gsm-process", "guardrail-metrics"],
    themeIds: ["21"],
  },
  {
    id: "gsm-process",
    ja: "Goals-Signals-Metrics",
    en: "GSM Process",
    definition: "ユーザー目標→行動シグナル→計測式の順に指標を逆算する手順。",
    relatedIds: ["heart-framework"],
    themeIds: ["21"],
  },
  {
    id: "guardrail-metrics",
    ja: "ガードレール指標",
    en: "Guardrail Metrics",
    definition: "主指標を伸ばす施策が体験や品質を毀損していないか監視する安全装置。",
    relatedIds: ["heart-framework", "vanity-metrics"],
    themeIds: ["21"],
  },
  {
    id: "vanity-metrics",
    ja: "虚栄の指標",
    en: "Vanity Metrics",
    definition: "見栄えは良いがユーザー価値や意思決定に直結しない指標。",
    relatedIds: ["goodharts-law"],
    themeIds: ["21"],
  },
  {
    id: "goodharts-law",
    ja: "グッドハートの法則",
    en: "Goodhart's Law",
    definition: "指標が目標になると良い指標ではなくなる、という最適化の罠。",
    relatedIds: ["vanity-metrics"],
    themeIds: ["21"],
  },
] satisfies GlossaryTerm[];
