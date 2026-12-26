import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "motion-design",
    ja: "モーションデザイン",
    en: "Motion Design",
    definition: "状態変化と操作フィードバックを動きで伝える設計。装飾目的の動きは避ける。",
    relatedIds: ["spatial-continuity", "reduce-motion-pref"],
    themeIds: ["25"],
  },
  {
    id: "easing-spring",
    ja: "イージングとスプリング",
    en: "Easing / Spring Physics",
    definition: "ease-out・ease-in・スプリングなど、動きの加速曲線と物理感の設計。",
    relatedIds: ["motion-design"],
    themeIds: ["25"],
  },
  {
    id: "spatial-continuity",
    ja: "空間の連続性",
    en: "Spatial Continuity",
    definition: "要素がどこから現れどこへ戻るかを示し、現在地を見失わせない原則。",
    relatedIds: ["motion-design"],
    themeIds: ["25"],
  },
  {
    id: "interruptible-animation",
    ja: "割り込み可能なアニメーション",
    en: "Interruptible Animation",
    definition: "完了を待たず次操作を受け付け、途中から滑らかに反転できる性質。",
    relatedIds: ["motion-design"],
    themeIds: ["25"],
  },
  {
    id: "reduce-motion-pref",
    ja: "視差効果を減らす",
    en: "Reduce Motion / prefers-reduced-motion",
    definition: "大きな移動を短いフェードへ置き換える OS・アクセシビリティ設定への追従。",
    relatedIds: ["motion-design", "wcag-22"],
    themeIds: ["25"],
  },
] satisfies GlossaryTerm[];
