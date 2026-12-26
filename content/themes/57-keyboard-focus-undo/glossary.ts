import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "focus-visible-ring",
    ja: "フォーカス可視化（:focus-visible）",
    en: "Focus-visible ring",
    definition:
      "キーボード操作時だけ明確なフォーカスリングを表示し、ポインタ操作時の不要な枠は抑える仕組み。",
    relatedIds: ["focus-trap-restoration", "roving-tabindex"],
    themeIds: ["57"],
  },
  {
    id: "focus-trap-restoration",
    ja: "フォーカストラップとフォーカス復帰",
    en: "Focus trap and restoration",
    definition:
      "モーダル中は Tab を内側に閉じ込め、閉じた瞬間に起動元へフォーカスを戻すキーボード制御。",
    relatedIds: ["focus-visible-ring"],
    themeIds: ["57"],
  },
  {
    id: "roving-tabindex",
    ja: "ロービング tabindex",
    en: "Roving tabindex",
    definition:
      "ツールバーやリストで Tab はブロック単位、矢印キーで項目間を移動するキーボードパターン。",
    relatedIds: ["focus-visible-ring"],
    themeIds: ["57"],
  },
  {
    id: "undo-first-operations",
    ja: "非破壊的取り消し（Undo-first）",
    en: "Undo-first operations",
    definition:
      "取り消せる操作は確認で止めず即実行し、トーストや ⌘Z で元に戻す設計。不可逆操作だけ重い確認を使う。",
    relatedIds: ["command-history-stack"],
    themeIds: ["57"],
  },
  {
    id: "command-history-stack",
    ja: "コマンド履歴スタック",
    en: "Command history stack",
    definition:
      "編集操作を past / future スタックで保持し、Undo・Redo の単位と深度を定義するデータ構造。",
    relatedIds: ["undo-first-operations"],
    themeIds: ["57"],
  },
  {
    id: "command-palette-shortcuts",
    ja: "コマンドパレットとキーボードショートカット",
    en: "Command palette and shortcuts",
    definition:
      "階層メニューを辿らず検索実行できる UI と、主要操作への OS 標準ショートカット割り当て。",
    relatedIds: ["undo-first-operations"],
    themeIds: ["57"],
  },
];
