import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "optical-alignment-visual-center",
    ja: "光学補正（オプティカル・アライメント）",
    en: "Optical Alignment",
    definition:
      "幾何学的なバウンディングボックスの中央ではなく、人間の目が中央に見える視覚的重心へ数pxずらす調整。再生三角形や矢印の丸ボタン内配置でよく使う。",
    relatedIds: ["overshoot-shape-balance", "nested-concentric-radius"],
    themeIds: ["53"],
  },
  {
    id: "overshoot-shape-balance",
    ja: "オーバーシュート",
    en: "Overshoot",
    definition:
      "円・三角・丸文字などは同じ幅・高さの四角より小さく見えるため、境界をわずかに外へはみ出させて視覚サイズを揃える手法。典型値は寸法の約1〜3%（アイコンでは最大11%程度）。",
    relatedIds: ["optical-alignment-visual-center", "optical-icon-grid-24"],
    themeIds: ["53", "54"],
  },
  {
    id: "nested-concentric-radius",
    ja: "入れ子角丸（同心角丸）",
    en: "Nested / Concentric Border Radius",
    definition:
      "角丸コンテナの内側に別の角丸要素を入れるとき、R_inner = max(0, R_outer − padding) に設定し、四隅の余白幅を一定に保つルール。",
    relatedIds: ["continuous-corner-squircle", "optical-alignment-visual-center"],
    themeIds: ["53", "42"],
  },
  {
    id: "continuous-corner-squircle",
    ja: "連続曲率（スクワークル）",
    en: "Continuous Corner / Squircle",
    definition:
      "直線から円弧へ急に切り替わる通常の角丸ではなく、曲率が滑らかに変化する角丸。iOS の RoundedRectangle(style: .continuous) が代表例。",
    relatedIds: ["nested-concentric-radius"],
    themeIds: ["53"],
  },
  {
    id: "layered-elevation-shadow",
    ja: "多層シャドウ",
    en: "Layered / Multi-layer Shadow",
    definition:
      "濃い影を1層だけ落とすのではなく、接地影・中間影・拡散影の2〜3層を薄い不透明度で重ね、自然な浮き上がりを作る表現。",
    relatedIds: ["darkmode-elevation"],
    themeIds: ["53", "27"],
  },
  {
    id: "optical-icon-grid-24",
    ja: "24px 光学グリッド",
    en: "24px Optical Icon Grid",
    definition:
      "アイコンを 24×24px のキーライン内に収め、形が違っても並んだときの視覚的な大きさを揃える設計図。テーマ54の線幅統一と併用する。",
    relatedIds: ["overshoot-shape-balance"],
    themeIds: ["53", "54"],
  },
];
