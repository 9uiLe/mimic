import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "parallel-view-tabs",
    ja: "タブ / セグメントコントロール",
    en: "Tabs / segmented control",
    definition:
      "同一コンテキスト内の並列ビューを切り替える部品。Tablist、Tab、Active Indicator、Tabpanel で構成する。",
    relatedIds: ["tablist-active-indicator", "stage-disclosure-pattern"],
    themeIds: ["59"],
  },
  {
    id: "accordion-disclosure",
    ja: "アコーディオン / ディスクロージャー",
    en: "Accordion / disclosure",
    definition:
      "見出し行をタップして詳細をその場で展開・格納する縦方向の開閉部品。Header Row・Chevron・Panel で構成する。",
    relatedIds: ["stage-disclosure-pattern", "parallel-view-tabs"],
    themeIds: ["59"],
  },
  {
    id: "linear-progress-stepper",
    ja: "ステッパー / プログレスステッパー",
    en: "Stepper / wizard progress",
    definition:
      "順序付き入力や手続きの現在地と進捗を示す部品。Step Node（番号または ✓）、Label、Connector Line で構成する。",
    relatedIds: ["parallel-view-tabs"],
    themeIds: ["59"],
  },
  {
    id: "tablist-active-indicator",
    ja: "アクティブインジケータ（タブ）",
    en: "Tab active indicator",
    definition:
      "選択中タブを示す下線・背景ピル・アクセント色など。色だけに頼らず太字や位置でも伝える。",
    relatedIds: ["parallel-view-tabs"],
    themeIds: ["59"],
  },
  {
    id: "stage-disclosure-pattern",
    ja: "段階的開示（Progressive Disclosure）",
    en: "Progressive disclosure",
    definition:
      "今必要な情報だけを先に見せ、残りはユーザー操作に応じて開示する原則。Tabs・Accordion・Stepper はその実装パターン。",
    relatedIds: ["accordion-disclosure", "parallel-view-tabs"],
    themeIds: ["59"],
  },
];
