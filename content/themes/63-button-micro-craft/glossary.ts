import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "optical-button-padding",
    ja: "光学ボタンパディング",
    en: "Optical button padding",
    definition:
      "文字の見た目重心に合わせ、左右と上下で非対称にとる余白。アイコン併記時は gap と optical inset を表でそろえる。",
    relatedIds: ["button-surface-highlight", "touch-target-hit-area"],
    themeIds: ["63"],
  },
  {
    id: "button-hit-slop",
    ja: "ヒットスロップ（見えないタップ拡張）",
    en: "Hit slop",
    definition:
      "見た目より広い当たり判定。min 44×44 CSS px 相当を保ちつつ、視覚サイズはコンパクトに保つ技法。",
    relatedIds: ["touch-target-hit-area", "optical-button-padding"],
    themeIds: ["63"],
  },
  {
    id: "button-surface-highlight",
    ja: "ボタン表面ハイライト",
    en: "Button surface highlight",
    definition:
      "上縁の細いハイライトと下縁のソフトシャドウで面の向きを示す。塗り一面だけより押せる質感が増す。",
    relatedIds: ["optical-button-padding"],
    themeIds: ["63"],
  },
  {
    id: "button-press-scale",
    ja: "押下スケール",
    en: "Press scale",
    definition:
      "active 時に約 0.97〜0.98 へ縮小し、入力が受け付けられた手応えを返す。reduced motion では無効化する。",
    relatedIds: ["button-states", "width-locked-loading"],
    themeIds: ["63"],
  },
  {
    id: "width-locked-loading",
    ja: "幅固定ローディング",
    en: "Width-locked loading",
    definition:
      "idle 時の outerWidth を記録し、Loading 中も min-width で維持してラベル→スピナーでもレイアウトが動かないこと。",
    relatedIds: ["double-submit", "button-states"],
    themeIds: ["63", "41"],
  },
  {
    id: "focus-visible-dual-ring",
    ja: "フォーカス可視の二重リング",
    en: "Focus-visible dual ring",
    definition:
      "キーボード操作時だけ、内側の枠線変化と外側の 2px オフセットのアウトラインを重ね、コントラストと分離を同時に満たす。",
    relatedIds: ["button-states"],
    themeIds: ["63"],
  },
  {
    id: "destructive-two-step",
    ja: "破壊的操作の二段階",
    en: "Destructive two-step",
    definition:
      "削除などは一度目で意図確認、二度目で実行。Primary 塗りと同列に置かず、文言と遅延で誤爆を防ぐ。",
    relatedIds: ["button-destructive-action", "double-submit"],
    themeIds: ["63", "41"],
  },
];
