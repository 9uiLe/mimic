import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "product-discovery",
    ja: "プロダクトディスカバリー",
    en: "Product Discovery",
    definition:
      "作るものを決める前に、解くべき課題と価値ある解決策を探る活動。デリバリーと対になる。",
    relatedIds: ["jobs-to-be-done", "validated-learning", "outcome-output"],
    themeIds: ["36"],
  },
  {
    id: "jobs-to-be-done",
    ja: "ジョブ理論",
    en: "Jobs to Be Done (JTBD)",
    definition:
      "利用者は機能ではなく、ある状況で片付けたい用事のために製品を雇う、と考える枠組み。",
    relatedIds: ["product-discovery", "hypothesis-riskiest-assumption"],
    themeIds: ["36"],
  },
  {
    id: "hypothesis-riskiest-assumption",
    ja: "仮説と最も危うい仮定",
    en: "Hypothesis & Riskiest Assumption",
    definition:
      "「こうすればこうなる」という検証前の考え。外れたとき全体が成り立たなくなる仮定から確かめる。",
    relatedIds: ["validated-learning", "prototype-fidelity"],
    themeIds: ["36"],
  },
  {
    id: "prototype-fidelity",
    ja: "プロトタイプの忠実度",
    en: "Prototype Fidelity",
    definition:
      "試作が本番にどれだけ近いか。Lo-fi は考え方の共有、Hi-fi は操作の細部の検証向き。",
    relatedIds: ["hypothesis-riskiest-assumption", "fake-door"],
    themeIds: ["36"],
  },
  {
    id: "validated-learning",
    ja: "検証可能な学習",
    en: "Validated Learning",
    definition: "作った量ではなく、仮説が支持されたか否定されたかを前進の基準にする考え方。",
    relatedIds: ["product-discovery", "outcome-output"],
    themeIds: ["36"],
  },
  {
    id: "fake-door",
    ja: "フェイクドア",
    en: "Fake Door",
    definition:
      "未実装機能の入口だけを置き需要を確かめる方法。期待を裏切らない説明が必要。",
    relatedIds: ["prototype-fidelity", "validated-learning"],
    themeIds: ["36"],
  },
  {
    id: "outcome-output",
    ja: "アウトカムとアウトプット",
    en: "Outcome / Output",
    definition:
      "アウトカムは利用者や事業の状態の変化、アウトプットは作った機能や画面。",
    relatedIds: ["product-discovery", "validated-learning"],
    themeIds: ["36"],
  },
];