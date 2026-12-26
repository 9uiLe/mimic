import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "diverge-converge",
    ja: "発散と収束",
    en: "Diverge & Converge",
    definition:
      "選択肢を増やす思考と減らす思考を意識的に分け、それぞれの段階でやることを限定する進め方。",
    relatedIds: ["double-diamond", "premature-convergence"],
    themeIds: ["40"],
  },
  {
    id: "double-diamond",
    ja: "ダブルダイヤモンド",
    en: "Double Diamond",
    definition: "課題の発散・定義と、解決案の発散・届け方の収束を2回繰り返すプロセスモデル。",
    relatedIds: ["diverge-converge"],
    themeIds: ["40"],
  },
  {
    id: "premature-convergence",
    ja: "早期収束の罠",
    en: "Premature Convergence",
    definition:
      "十分に案を広げる前にひとつの案へ決めてしまうこと。最初の案が基準になり、アンカリングバイアスを強める。",
    relatedIds: ["diverge-converge", "three-direction-exploration"],
    themeIds: ["40"],
  },
  {
    id: "crazy-eights",
    ja: "クレイジーエイト",
    en: "Crazy 8s",
    definition: "短時間に複数スケッチを描き、質より数で発想の幅を広げる発散の手法。",
    relatedIds: ["diverge-converge"],
    themeIds: ["40"],
  },
  {
    id: "three-direction-exploration",
    ja: "3方向の探索",
    en: "3-Direction Exploration",
    definition:
      "同じ課題に対し、情報の置き場所や主導線が明確に異なる3案を粗い精度で並べて比べるやり方。",
    relatedIds: ["evaluation-criteria", "premature-convergence"],
    themeIds: ["40"],
  },
  {
    id: "evaluation-criteria",
    ja: "評価軸・収束基準",
    en: "Evaluation Criteria",
    definition:
      "案を比べる観点と重み。利用者とプロダクトの目的から、案を見る前に決め、判断の根拠を残す。",
    relatedIds: ["three-direction-exploration"],
    themeIds: ["40"],
  },
];
