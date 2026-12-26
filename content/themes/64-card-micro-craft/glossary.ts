import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "nested-card-radius",
    ja: "カード入れ子角丸",
    en: "Nested card radius",
    definition: "R_inner = max(0, R_outer − padding) でメディアと内枠の曲率を同心に揃える。",
    relatedIds: ["concentric-corner-radius", "layered-elevation-shadow"],
    themeIds: ["64", "42"],
  },
  {
    id: "layered-card-shadow",
    ja: "カード多層シャドウ",
    en: "Layered card shadow",
    definition: "接地影・中間影・拡散影を低不透明度で重ね、単一の濃い影より自然な浮きを作る。",
    relatedIds: ["card-elevation", "nested-card-radius"],
    themeIds: ["64", "53"],
  },
  {
    id: "stretched-card-link",
    ja: "Stretched Link（カード全面リンク）",
    en: "Stretched card link",
    definition:
      "カード全体をひとつのリンクにし、内部のメタやバッジは z-index で上に残す。入れ子ボタンを避ける。",
    relatedIds: ["nested-interactive-elements", "card-ui"],
    themeIds: ["64", "42"],
  },
  {
    id: "card-media-aspect",
    ja: "カードメディア縦横比",
    en: "Card media aspect ratio",
    definition: "一覧で H_media = W × ratioH/ratioW を固定し、画像遅延でもグリッド高さを揃える。",
    relatedIds: ["card-aspect-ratio", "aspect-ratio-media-container"],
    themeIds: ["64", "42"],
  },
  {
    id: "card-line-clamp",
    ja: "タイトル line-clamp",
    en: "Card title line-clamp",
    definition: "見出しを 2〜3 行で切り、グリッド行の予測可能な高さを保つ。",
    relatedIds: ["card-anatomy"],
    themeIds: ["64"],
  },
  {
    id: "card-hover-lift",
    ja: "ホバー lift 2px",
    en: "Card hover lift",
    definition:
      "fine pointer 時に translateY(-2px) と影を一段強め、クリック可能なカードのシグナルにする。",
    relatedIds: ["layered-card-shadow"],
    themeIds: ["64"],
  },
  {
    id: "card-grid-equal-height",
    ja: "グリッド等高",
    en: "Equal-height card grid",
    definition:
      "CSS grid の align-stretch と flex 内側でフッターを下揃えし、行内カード高を揃える。",
    relatedIds: ["card-media-aspect", "card-line-clamp"],
    themeIds: ["64"],
  },
];
