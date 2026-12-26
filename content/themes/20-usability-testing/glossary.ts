import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "usability-testing",
    ja: "ユーザビリティテスト",
    en: "Usability Testing",
    definition: "対象ユーザーにタスク操作をしてもらい、使い勝手の問題を発見する実証評価。",
    relatedIds: ["think-aloud", "leading-question"],
    themeIds: ["20"],
  },
  {
    id: "think-aloud",
    ja: "思考発話法",
    en: "Think-Aloud Protocol",
    definition: "操作しながら頭の中の期待を声に出してもらい、メンタルモデルを可視化する技法。",
    relatedIds: ["usability-testing"],
    themeIds: ["20"],
  },
  {
    id: "leading-question",
    ja: "誘導質問",
    en: "Leading Question",
    definition: "期待する答えや操作手順を無意識に示唆してしまう NG な質問。",
    relatedIds: ["usability-testing"],
    themeIds: ["20"],
  },
  {
    id: "time-on-task",
    ja: "タスク所要時間",
    en: "Time on Task",
    definition: "タスク完了までの所要時間。完了率と合わせて改善の効果を測る。",
    relatedIds: ["usability-testing"],
    themeIds: ["20"],
  },
  {
    id: "five-user-rule",
    ja: "5人テストの法則",
    en: "Five-User Testing Rule",
    definition: "定性テストは5人程度で主要問題の多くが見つかるという経験則。",
    relatedIds: ["usability-testing"],
    themeIds: ["20"],
  },
] satisfies GlossaryTerm[];
