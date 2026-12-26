import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "dark-patterns",
    ja: "ダークパターン",
    en: "Dark Patterns / Deceptive Design",
    definition: "意図しない購入・同意・継続へ誘導するため、選択肢や文言を意図的に歪めた設計。",
    relatedIds: ["confirmshaming", "default-effect", "sludge"],
    themeIds: ["31"],
  },
  {
    id: "nudge",
    ja: "ナッジと選択アーキテクチャ",
    en: "Nudge & Choice Architecture",
    definition:
      "禁止せず、並べ方や初期値で望ましい行動を後押しすること。誰のための望ましさかが倫理の分かれ目。",
    relatedIds: ["default-effect", "dark-patterns"],
    themeIds: ["31"],
  },
  {
    id: "default-effect",
    ja: "既定値効果",
    en: "Default Effect",
    definition: "初期状態のまま変更しない人が多い傾向。事前チェック済み同意は典型的な悪用例。",
    relatedIds: ["nudge", "dark-patterns"],
    themeIds: ["31"],
  },
  {
    id: "confirmshaming",
    ja: "コンファームシェイミング",
    en: "Confirmshaming",
    definition: "拒否の選択肢に罪悪感や恥ずかしさを誘う言葉を使う手法。",
    relatedIds: ["dark-patterns"],
    themeIds: ["31"],
  },
  {
    id: "loss-aversion-scarcity",
    ja: "損失回避と希少性",
    en: "Loss Aversion & Scarcity",
    definition:
      "損失を過大評価し「残りわずか」で焦らせるバイアス。根拠のない緊急性は欺瞞になりうる。",
    relatedIds: ["dark-patterns"],
    themeIds: ["31"],
  },
  {
    id: "sludge",
    ja: "スラッジ",
    en: "Sludge",
    definition: "解約や退会の手順をわざと複雑にしてやめにくくする摩擦。ナッジの逆方向の悪用。",
    relatedIds: ["dark-patterns"],
    themeIds: ["31"],
  },
];
