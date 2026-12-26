import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "object-oriented-ui",
    ja: "オブジェクト指向UI（OOUI）",
    en: "Object-Oriented UI",
    definition:
      "ユーザーが関心を持つ名詞（オブジェクト）を先に並べ、一覧（Collection）から詳細（Single）へ進んだあとに操作（動詞）を紐づける設計手法。",
    relatedIds: ["collection-single-view", "task-oriented-menu-ia", "information-architecture"],
    themeIds: ["55"],
  },
  {
    id: "collection-single-view",
    ja: "コレクションビューとシングルビュー",
    en: "Collection & Single View",
    definition:
      "オブジェクトの集合を見せる一覧画面と、1オブジェクトの属性・操作をまとめる詳細画面のペア。OOUI の基本骨格。",
    relatedIds: ["object-oriented-ui", "canonical-entry-point-ia"],
    themeIds: ["55"],
  },
  {
    id: "task-oriented-menu-ia",
    ja: "タスク指向メニュー",
    en: "Task-Oriented Menu",
    definition:
      "「〜を変更する」「〜を削除する」など動詞を最上位ナビやトップページに並べ、画面ごとに手続きを増やす構造。機能追加で迷子になりやすい。",
    relatedIds: ["object-oriented-ui", "task-oriented"],
    themeIds: ["55", "10"],
  },
  {
    id: "modeless-object-actions",
    ja: "オブジェクト上のモードレス操作",
    en: "Modeless Object Actions",
    definition:
      "編集モードや削除モードなど専用画面を挟まず、Single 画面上でステータス変更や削除を直接行える状態。",
    relatedIds: ["collection-single-view", "object-oriented-ui"],
    themeIds: ["55"],
  },
  {
    id: "canonical-entry-point-ia",
    ja: "ルートの一意性（正準入口）",
    en: "Canonical Entry Point",
    definition:
      "同じデータや同じ遷移先への導線を二重に並べず、ユーザーが覚える主導線を1本に絞る情報設計の原則。",
    relatedIds: ["collection-single-view", "information-architecture"],
    themeIds: ["55"],
  },
  {
    id: "ia-breadth-depth",
    ja: "IA の幅と深さ",
    en: "IA Breadth and Depth",
    definition:
      "最上位ナビの項目数（幅 b）と階層の深さ d の関係 N ≈ b^d。OOUI では主要名詞を幅に置き、深さは Collection→Single に抑える。",
    relatedIds: ["information-architecture", "navigation-depth"],
    themeIds: ["55", "11"],
  },
];
