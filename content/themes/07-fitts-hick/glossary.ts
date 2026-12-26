import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "fitts-law",
    ja: "フィッツの法則",
    en: "Fitts's Law",
    definition: "目標への到達時間は距離に比例し、幅（大きさ）に反比例する操作時間のモデル。",
    relatedIds: ["hit-target", "index-of-difficulty"],
    themeIds: ["07", "09"],
  },
  {
    id: "hicks-law",
    ja: "ヒックの法則",
    en: "Hick's Law",
    definition: "選択肢が増えるほど決定までの時間が長くなる（おおむね対数的に）法則。",
    relatedIds: ["progressive-disclosure", "chunking"],
    themeIds: ["07"],
  },
  {
    id: "index-of-difficulty",
    ja: "難易度指数",
    en: "Index of Difficulty",
    definition: "フィッツの法則で距離と目標幅から求める操作難易度（ビット単位）。",
    relatedIds: ["fitts-law"],
    themeIds: ["07"],
  },
  {
    id: "hit-target",
    ja: "タップ領域",
    en: "Hit Target",
    definition: "見た目とは別にタップを受け付ける範囲。最小44pt/48dpが実務の目安。",
    relatedIds: ["target-size", "fitts-law"],
    themeIds: ["07", "09"],
  },
  {
    id: "edge-target",
    ja: "画面端の無限の幅",
    en: "Edge as Infinite Target",
    definition: "画面端はポインタがそれ以上進めないため実質的に無限に大きい目標になる応用。",
    relatedIds: ["fitts-law"],
    themeIds: ["07"],
  },
];
