import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "i18n-l10n",
    ja: "国際化と地域化",
    en: "i18n & l10n",
    definition:
      "国際化は複数言語や地域に対応できる構造を作ること。地域化は翻訳と日付・通貨・単位の調整を行うこと。",
    relatedIds: ["text-expansion", "rtl-layout-mirror"],
    themeIds: ["34"],
  },
  {
    id: "text-expansion",
    ja: "文字の膨張",
    en: "Text Expansion",
    definition:
      "翻訳によって文字列が長くなる現象。短いラベルがドイツ語などで大きく伸びることがある。",
    relatedIds: ["i18n-l10n", "pseudolocalization"],
    themeIds: ["34"],
  },
  {
    id: "rtl-layout-mirror",
    ja: "RTL とレイアウトのミラーリング",
    en: "RTL Layout Mirroring",
    definition:
      "右から左に読む言語向けに並び順を反転し、進行方向を示すアイコンも反転する配置の考え方。",
    relatedIds: ["i18n-l10n", "edge-case-stress"],
    themeIds: ["34"],
  },
  {
    id: "edge-case-stress",
    ja: "エッジケースとストレステスト",
    en: "Edge Cases & Stress Testing",
    definition: "極端に長い・空・ゼロ・最大値など通常外の入力で画面を試し、崩れを先取りする手法。",
    relatedIds: ["empty-state-copy", "pseudolocalization"],
    themeIds: ["34"],
  },
  {
    id: "empty-state-copy",
    ja: "空状態の文言",
    en: "Empty State Copy",
    definition: "データがない・0件のときに空白のままにせず、状況と次の行動を伝える表示設計。",
    relatedIds: ["edge-case-stress"],
    themeIds: ["34"],
  },
  {
    id: "pseudolocalization",
    ja: "疑似ローカライズ",
    en: "Pseudolocalization",
    definition:
      "翻訳前に文字を長くしたり記号を付けたりした偽訳文で、レイアウト余裕を確かめる手法。",
    relatedIds: ["text-expansion", "edge-case-stress"],
    themeIds: ["34"],
  },
  {
    id: "stress-preview-matrix",
    ja: "ストレスプレビュー条件",
    en: "Stress Preview Matrix",
    definition:
      "最長訳文・空・RTL・最大文字サイズ・狭い画面など、画面ごとに試すデータ条件の標準セット。",
    relatedIds: ["edge-case-stress", "pseudolocalization"],
    themeIds: ["34"],
  },
];
