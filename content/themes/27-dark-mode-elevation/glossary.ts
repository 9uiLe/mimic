import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "darkmode-elevation",
    ja: "エレベーション / サーフェス階層",
    en: "Elevation / Surface Hierarchy",
    definition:
      "背景・グループ・モーダルやカードの前後関係を、影ではなく面の明るさの差で表現する設計。",
    relatedIds: ["darkmode-semantic-tokens", "darkmode-hairline-border"],
    themeIds: ["27"],
  },
  {
    id: "darkmode-halation",
    ja: "ハレーション",
    en: "Halation",
    definition: "純黒背景に純白文字を置いたとき輪郭がにじんで眩しく見える現象。暗所で特に強い。",
    relatedIds: ["darkmode-elevation", "darkmode-desaturation"],
    themeIds: ["27"],
  },
  {
    id: "darkmode-desaturation",
    ja: "暗所向け彩度補正",
    en: "Desaturation for Dark Surfaces",
    definition:
      "ライト用の高彩度アクセントを暗背景に置くと疲れるため、ダーク専用トークンで彩度と明度を調整する手法。",
    relatedIds: ["darkmode-halation", "darkmode-semantic-tokens"],
    themeIds: ["27"],
  },
  {
    id: "darkmode-ios-semantic",
    ja: "Base と Elevated の二重階層",
    en: "iOS Semantic Elevated Colors",
    definition:
      "systemBackground 系セマンティック色が、シート表示時に一段明るくなる Elevated 特性を持つ iOS の設計。",
    relatedIds: ["darkmode-elevation"],
    themeIds: ["27"],
  },
  {
    id: "darkmode-semantic-tokens",
    ja: "セマンティックカラートークン",
    en: "Semantic Color Tokens",
    definition:
      "gray-900 のような見た目名ではなく、bg.base / text.secondary のように役割で色を参照する設計。",
    relatedIds: ["darkmode-elevation", "darkmode-desaturation"],
    themeIds: ["27"],
  },
  {
    id: "darkmode-hairline-border",
    ja: "ヘアラインボーダー",
    en: "Subtle Hairline Border",
    definition: "暗背景で面境界が溶けるのを防ぐ、白の低不透明度で引く 1px 境界線。",
    relatedIds: ["darkmode-elevation"],
    themeIds: ["27"],
  },
] satisfies GlossaryTerm[];
