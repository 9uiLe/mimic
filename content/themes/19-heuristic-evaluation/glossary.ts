import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "heuristic-evaluation",
    ja: "ヒューリスティック評価",
    en: "Heuristic Evaluation",
    definition: "確立されたユーザビリティ原則に照らし合わせて UI の問題と深刻度を洗い出す手法。",
    relatedIds: ["nielsen-heuristics", "severity-rating"],
    themeIds: ["19"],
  },
  {
    id: "nielsen-heuristics",
    ja: "ニールセンの10原則",
    en: "Nielsen's Usability Heuristics",
    definition: "状態の視認性、一貫性、エラー防止、記憶より再認など、UI 点検の10観点。",
    relatedIds: ["heuristic-evaluation", "recognition-recall"],
    themeIds: ["19"],
  },
  {
    id: "severity-rating",
    ja: "深刻度レーティング",
    en: "Severity Rating",
    definition: "発見した問題を0〜4の5段階で評価し、修正優先度を決める基準。",
    relatedIds: ["heuristic-evaluation"],
    themeIds: ["19"],
  },
  {
    id: "cognitive-walkthrough",
    ja: "認知的ウォークスルー",
    en: "Cognitive Walkthrough",
    definition:
      "初見ユーザーの頭の中でタスクを1ステップずつ辿り、次操作の分かりやすさを検証する手法。",
    relatedIds: ["heuristic-evaluation", "usability-testing"],
    themeIds: ["19"],
  },
  {
    id: "recognition-recall",
    ja: "記憶より再認",
    en: "Recognition Rather Than Recall",
    definition: "暗記させるのではなく、選択肢や履歴を見える形で提示する原則。",
    relatedIds: ["nielsen-heuristics"],
    themeIds: ["19"],
  },
] satisfies GlossaryTerm[];
