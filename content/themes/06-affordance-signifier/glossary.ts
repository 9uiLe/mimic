import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "affordance",
    ja: "アフォーダンス",
    en: "Affordance",
    definition: "対象とユーザーの関係として成立する行為の可能性。",
    relatedIds: ["signifier", "discoverability"],
    themeIds: ["06"],
  },
  {
    id: "signifier",
    ja: "シグニファイア",
    en: "Signifier",
    definition: "どこで何ができるかを知覚させる手がかり。ボタン形状、シェブロン、枠線など。",
    relatedIds: ["affordance", "false-affordance"],
    themeIds: ["06"],
  },
  {
    id: "false-affordance",
    ja: "偽のアフォーダンス",
    en: "False Affordance",
    definition: "押せそうに見えるのに反応しない、手がかりと挙動の不一致。",
    relatedIds: ["signifier"],
    themeIds: ["06"],
  },
  {
    id: "hidden-affordance",
    ja: "隠れたアフォーダンス",
    en: "Hidden Affordance",
    definition: "操作できるのに手がかりがなく発見されない状態。",
    relatedIds: ["discoverability"],
    themeIds: ["06"],
  },
  {
    id: "discoverability",
    ja: "発見可能性",
    en: "Discoverability",
    definition: "説明なしに何ができ、今どういう状態かを見つけられる度合い。",
    relatedIds: ["signifier"],
    themeIds: ["06"],
  },
  {
    id: "ui-feedback",
    ja: "フィードバック（UI）",
    en: "Feedback",
    definition: "操作の結果を短い時間内に画面で返すこと。シグニファイアとセットで設計する。",
    relatedIds: ["affordance"],
    themeIds: ["06"],
  },
];
