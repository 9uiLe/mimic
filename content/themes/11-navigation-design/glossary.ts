import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "navigation-architecture",
    ja: "ナビゲーションアーキテクチャ",
    en: "Navigation Architecture",
    definition: "画面同士の接続と遷移ルール全体。Tab / Stack / Modal で空間モデルを作る。",
    relatedIds: ["wayfinding", "flat-navigation"],
    themeIds: ["11"],
  },
  {
    id: "flat-navigation",
    ja: "フラットナビゲーション",
    en: "Flat Navigation",
    definition: "並列なトップレベル（通常3〜5）を常時表示し、ワンタップで往復できる構造。",
    relatedIds: ["navigation-architecture", "hierarchical-navigation"],
    themeIds: ["11"],
  },
  {
    id: "hierarchical-navigation",
    ja: "階層型ナビゲーション",
    en: "Hierarchical Navigation",
    definition: "一覧から詳細へ深掘りする親子構造。戻る操作で一段ずつ戻れる LIFO の文脈。",
    relatedIds: ["navigation-depth", "modal-presentation"],
    themeIds: ["11"],
  },
  {
    id: "modal-presentation",
    ja: "モーダルプレゼンテーション",
    en: "Modal Presentation",
    definition:
      "文脈を一時中断し、完了か破棄で終わる独立タスクを隔離する遷移。多重ネストは避ける。",
    relatedIds: ["hierarchical-navigation", "wayfinding"],
    themeIds: ["11"],
  },
  {
    id: "wayfinding",
    ja: "ウェイファインディング",
    en: "Wayfinding",
    definition: "今どこにいて、どこから来て、次にどこへ行けるかが即座に分かる性質。",
    relatedIds: ["navigation-architecture", "navigation-depth"],
    themeIds: ["11"],
  },
  {
    id: "navigation-depth",
    ja: "ナビゲーション深度",
    en: "Navigation Depth",
    definition: "トップから目的画面までの階層数。モバイルでは3階層超で迷子リスクが急増する。",
    relatedIds: ["wayfinding", "hierarchical-navigation"],
    themeIds: ["11"],
  },
  {
    id: "spatial-memory",
    ja: "空間記憶",
    en: "Spatial Memory",
    definition:
      "遷移アニメーションの方向を物理空間として記憶し、戻る操作を予測する認知メカニズム。",
    relatedIds: ["modal-presentation", "hierarchical-navigation"],
    themeIds: ["11"],
  },
];
