import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "toast-snackbar",
    ja: "トースト / スナックバー",
    en: "Toast / snackbar",
    definition: "数秒だけ浮かび自動消滅する一時フィードバック。Undo 付き Snackbar も含む。",
    relatedIds: ["toast-queue", "aria-live-region"],
    themeIds: ["48"],
  },
  {
    id: "persistent-banner",
    ja: "パーシステントバナー",
    en: "Persistent banner",
    definition: "画面上部に常駐し、システム状態が解消するまで消えない帯状通知。",
    relatedIds: ["aria-live-region"],
    themeIds: ["48"],
  },
  {
    id: "inline-alert",
    ja: "インラインアラート",
    en: "Inline alert",
    definition: "問題箇所の直近に埋め込み、ユーザーが修正するまで残るエラーメッセージ。",
    relatedIds: ["toast-snackbar"],
    themeIds: ["48"],
  },
  {
    id: "aria-live-region",
    ja: "ライブリージョン",
    en: "ARIA live region",
    definition:
      "フォーカスを奪わずスクリーンリーダーへ動的文言を読み上げる仕組み。polite / assertive を使い分ける。",
    relatedIds: ["toast-snackbar", "inline-alert"],
    themeIds: ["48"],
  },
  {
    id: "toast-queue",
    ja: "トーストキューと統合",
    en: "Toast queue and coalescing",
    definition: "同時表示を1件に制限し、同種メッセージを件数統合してトースト嵐を防ぐ制御。",
    relatedIds: ["toast-snackbar"],
    themeIds: ["48"],
  },
];
