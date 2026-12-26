import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "navigation-chrome",
    ja: "ナビゲーションクローム",
    en: "Navigation chrome",
    definition: "App Bar / Tab Bar / Drawer など現在地と移動を担う永続UI枠。",
    relatedIds: ["bottom-tab-bar"],
    themeIds: ["49"],
  },
  {
    id: "large-title-collapse",
    ja: "ラージタイトルの折りたたみ",
    en: "Large title collapse",
    definition:
      "スクロール開始後に大きなタイトルをインラインヘッダーへ縮約し閲覧面積を広げる挙動。",
    relatedIds: ["navigation-chrome"],
    themeIds: ["49"],
  },
  {
    id: "bottom-tab-bar",
    ja: "ボトムタブバー",
    en: "Bottom tab bar",
    definition: "画面下端で3〜5個の並列トップ階層を1タップで切り替える主幹ナビ。",
    relatedIds: ["navigation-chrome", "overflow-menu"],
    themeIds: ["49"],
  },
  {
    id: "overflow-menu",
    ja: "オーバーフローメニュー",
    en: "Overflow menu",
    definition: "App Bar 右上の上限を超えた二次操作を ⋯ メニューへ退避する仕組み。",
    relatedIds: ["bottom-tab-bar"],
    themeIds: ["49"],
  },
  {
    id: "navigation-drawer",
    ja: "ナビゲーションドロワー",
    en: "Navigation drawer",
    definition: "端からスライドする引き出しメニュー。主要機能の収納場所にはしない。",
    relatedIds: ["navigation-chrome"],
    themeIds: ["49"],
  },
];
