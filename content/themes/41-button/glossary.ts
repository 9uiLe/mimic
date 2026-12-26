import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "button-hierarchy",
    ja: "ボタンの階層（Primary / Secondary / Tertiary）",
    en: "Button hierarchy",
    definition:
      "操作の重要度を塗りの強さで段階的に表す考え方。Primary は塗りつぶし、Secondary は枠線、Tertiary は文字だけが一般的。",
    relatedIds: ["button-destructive-action", "touch-target-hit-area"],
    themeIds: ["41"],
  },
  {
    id: "button-destructive-action",
    ja: "破壊的操作",
    en: "Destructive action",
    definition: "削除や退会など元に戻しにくい操作。赤系や離れた配置で区別し、確認を挟む。",
    relatedIds: ["button-hierarchy", "button-states"],
    themeIds: ["41"],
  },
  {
    id: "touch-target-hit-area",
    ja: "タップターゲット / 当たり判定",
    en: "Touch target / hit area",
    definition:
      "指やポインタが反応する領域。iOS 44×44pt、Material 48×48dp を最小の目安とする。見た目より広いことがある。",
    relatedIds: ["button-hierarchy"],
    themeIds: ["41", "09"],
  },
  {
    id: "button-states",
    ja: "ボタンの状態",
    en: "Button states",
    definition:
      "Default・Pressed・Focused・Loading・Disabled など、同じボタンが操作や処理の進みで取る見た目の集合。",
    relatedIds: ["double-submit", "button-hierarchy"],
    themeIds: ["41"],
  },
  {
    id: "double-submit",
    ja: "二重送信",
    en: "Double submit",
    definition:
      "処理中に同じボタンが何度も押され同じ処理が重複すること。Loading 中にボタンを受け付けなくして防ぐ。",
    relatedIds: ["button-states"],
    themeIds: ["41"],
  },
];
