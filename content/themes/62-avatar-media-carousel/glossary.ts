import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "avatar-fallback-stack",
    ja: "アバターの3段フォールバック",
    en: "Avatar fallback stack",
    definition:
      "画像→イニシャル→汎用アイコンの順で劣化表示し、壊れアイコンを露出させない状態機械。",
    relatedIds: ["cover-scale-object-fit"],
    themeIds: ["62"],
  },
  {
    id: "aspect-ratio-media-container",
    ja: "アスペクト比コンテナ",
    en: "Aspect-ratio media container",
    definition: "16:9・4:3・1:1 などの比率を親で予約し、子画像を cover で切り抜く枠。",
    relatedIds: ["cls-cumulative-layout-shift", "cover-scale-object-fit"],
    themeIds: ["62"],
  },
  {
    id: "cls-cumulative-layout-shift",
    ja: "CLS（Cumulative Layout Shift）",
    en: "Cumulative Layout Shift",
    definition:
      "メディア読み込み後に下のコンテンツが押し下げられるレイアウトズレ指標（Core Web Vitals）。",
    relatedIds: ["aspect-ratio-media-container"],
    themeIds: ["62"],
  },
  {
    id: "carousel-peek-affordance",
    ja: "カルーセル Peek（チラ見せ）",
    en: "Carousel peek affordance",
    definition: "次カードの端を 12〜18% 見せて横スクロール可能であることを示すシグニファイア。",
    relatedIds: ["aspect-ratio-media-container"],
    themeIds: ["62"],
  },
  {
    id: "cover-scale-object-fit",
    ja: "Cover スケール（object-fit: cover）",
    en: "Cover scale",
    definition: "max(W_box/W_img,H_box/H_img) で伸ばさず余白も出さず埋める切り抜き規則。",
    relatedIds: ["avatar-fallback-stack", "aspect-ratio-media-container"],
    themeIds: ["62"],
  },
];
