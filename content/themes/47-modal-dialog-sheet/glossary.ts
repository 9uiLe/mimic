import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "modal-vs-non-modal",
    ja: "モーダルとノンモーダル",
    en: "Modal vs non-modal",
    definition:
      "モーダルは閉じるまで背後を操作不能にする強制モード。ノンモーダルは背後と並行操作できる。",
    relatedIds: ["scrim-backdrop", "focus-trap"],
    themeIds: ["47"],
  },
  {
    id: "scrim-backdrop",
    ja: "スクリム（バックドロップ）",
    en: "Scrim / backdrop",
    definition: "背後を半透明に暗転させ焦点を前景へ移す遮蔽層。ライトディスミスの受け皿にもなる。",
    relatedIds: ["modal-vs-non-modal", "light-dismiss"],
    themeIds: ["47"],
  },
  {
    id: "detent-snap-point",
    ja: "デテント（スナップポイント）",
    en: "Detent / snap point",
    definition: "ボトムシートが静止する高さ段階。medium 45%前後と large 90%前後が一般的。",
    relatedIds: ["light-dismiss"],
    themeIds: ["47"],
  },
  {
    id: "focus-trap",
    ja: "フォーカストラップ",
    en: "Focus trap",
    definition:
      "モーダル表示中にキーボードやスクリーンリーダーのフォーカスが背後へ抜けないように閉じ込める要件。",
    relatedIds: ["modal-vs-non-modal"],
    themeIds: ["47"],
  },
  {
    id: "light-dismiss",
    ja: "ライトディスミス",
    en: "Light dismiss",
    definition:
      "スクリムタップや下スワイプでキャンセルボタンなしに閉じる挙動。未保存入力があるときは無効にする。",
    relatedIds: ["scrim-backdrop", "detent-snap-point"],
    themeIds: ["47"],
  },
];
