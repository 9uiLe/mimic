import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "dropdown-action-menu",
    ja: "ドロップダウンメニュー",
    en: "Dropdown / action menu",
    definition:
      "「⋯」や設定ボタンから開く操作リスト。項目選択で即実行し閉じる。値選択用 Select とは別物。",
    relatedIds: ["context-menu-surface", "menu-light-dismiss"],
    themeIds: ["60"],
  },
  {
    id: "context-menu-surface",
    ja: "コンテキストメニュー",
    en: "Context menu",
    definition:
      "カードや行を右クリック（PC）・長押し（モバイル）した位置に出る操作一覧。重要操作だけここに隠さない。",
    relatedIds: ["dropdown-action-menu", "collision-flip-clamp"],
    themeIds: ["60"],
  },
  {
    id: "popover-floating-panel",
    ja: "ポップオーバー",
    en: "Popover",
    definition:
      "アンカーに紐づく非モーダルな小パネル。フィルター、日付選択などメニュー以外の任意 UI を載せる。",
    relatedIds: ["collision-flip-clamp"],
    themeIds: ["60"],
  },
  {
    id: "collision-flip-clamp",
    ja: "衝突回避（Flip & Clamp）",
    en: "Collision detection",
    definition:
      "画面端ではみ出すとき展開方向を反転（Flip）し、横位置を画面内へ押し戻す（Clamp）配置アルゴリズム。",
    relatedIds: ["dropdown-action-menu", "popover-floating-panel"],
    themeIds: ["60"],
  },
  {
    id: "menu-light-dismiss",
    ja: "ライトディスミス",
    en: "Light dismiss",
    definition:
      "外側タップや Esc で即閉じる挙動。大きく失われる入力がある画面では確認付きモーダルを選ぶ。",
    relatedIds: ["dropdown-action-menu"],
    themeIds: ["60"],
  },
];
