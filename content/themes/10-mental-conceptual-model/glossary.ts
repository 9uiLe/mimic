import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "mental-model",
    ja: "メンタルモデル",
    en: "Mental Model",
    definition:
      "ユーザーが対象の構成や動きについて頭の中に持っている理解。経験から作られ、人や状況で異なる。",
    relatedIds: ["conceptual-model", "system-image"],
    themeIds: ["10"],
  },
  {
    id: "conceptual-model",
    ja: "概念モデル",
    en: "Conceptual Model",
    definition:
      "デザイナーがユーザーに理解してもらうために設計する、対象の仕組みの説明。情報設計の土台になる。",
    relatedIds: ["mental-model", "implementation-model"],
    themeIds: ["10"],
  },
  {
    id: "implementation-model",
    ja: "実装モデル",
    en: "Implementation Model",
    definition: "データベースや API の内部構造。画面にそのまま出すとユーザーの理解とずれる。",
    relatedIds: ["conceptual-model", "task-oriented"],
    themeIds: ["10"],
  },
  {
    id: "system-image",
    ja: "システムイメージ",
    en: "System Image",
    definition:
      "画面・ラベル・説明など、ユーザーが実際に目にする手がかりの総体。概念モデルを学ぶ唯一の入口。",
    relatedIds: ["mental-model", "conceptual-model"],
    themeIds: ["10"],
  },
  {
    id: "gulf-of-execution",
    ja: "実行の淵",
    en: "Gulf of Execution",
    definition: "やりたいことをどう操作すればよいかわからない、意図と操作の隔たり。",
    relatedIds: ["gulf-of-evaluation", "task-oriented"],
    themeIds: ["10"],
  },
  {
    id: "gulf-of-evaluation",
    ja: "評価の淵",
    en: "Gulf of Evaluation",
    definition: "操作結果がどうなったか読み取れない、フィードバックと理解の隔たり。",
    relatedIds: ["gulf-of-execution", "system-image"],
    themeIds: ["10"],
  },
  {
    id: "task-oriented",
    ja: "タスク指向",
    en: "Task-oriented Design",
    definition:
      "機能やデータ単位ではなく、ユーザーが達成したい用事の単位で画面や導線を組み立てる考え方。",
    relatedIds: ["mental-model", "information-architecture"],
    themeIds: ["10"],
  },
  {
    id: "information-architecture",
    ja: "情報アーキテクチャ",
    en: "Information Architecture",
    definition:
      "情報の分類・命名・配置を設計し、探しやすくする技法。メンタルモデルに合った構造が求められる。",
    relatedIds: ["conceptual-model", "task-oriented"],
    themeIds: ["10"],
  },
];
