import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "icon-family-single-import",
    themeId: "54",
    title:
      "画面・モジュール内のアイコンライブラリ import を1ファミリーに限定（Lucide / Material Symbols / SF Symbols 等）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["eslint no-restricted-imports", "dependency-cruiser"],
      "web-mobile": ["同上"],
      ios: ["SwiftLint カスタム（許可 symbol set）"],
      android: ["detekt / Gradle 依存ルール"],
    },
    rationale: "ライブラリ混在は静的解析で止められる。比喩の妥当性は人が判断する。",
    sourceIds: ["material-3", "apple-hig"],
  },
  {
    id: "icon-stroke-viewbox-lint",
    themeId: "54",
    title:
      "カスタム SVG の viewBox が 0 0 24 24 で stroke-width がファミリー規定（例: 1.75px）から逸脱しない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "stroke-width 1.5〜2.0（ファミリー定義1値）",
      "web-mobile": "同上",
    },
    tools: {
      "web-desktop": ["SVGO CI", "カスタム AST テスト"],
      "web-mobile": ["同上"],
    },
    rationale: "幾何パラメータは機械検査向き。独自イラストの意味はレビュー領域。",
    sourceIds: ["optical-sizing-icon-design", "material-3"],
  },
  {
    id: "media-aspect-ratio-required",
    themeId: "54",
    title:
      "サムネイル・アバター・カード Media に aspect-ratio（または固定枠）と object-fit: cover 相当を必須化",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["ラッパー Image コンポーネント型", "Playwright CLS"],
      "web-mobile": ["390px CLS", "axe"],
      ios: ["Thumbnail16x9 ラッパー", "AsyncImage placeholder"],
      android: ["Coil ContentScale.Crop", "Compose aspectRatio"],
    },
    rationale: "縦横比固定は型と Lint で強制できる。構図の美しさは別途レビュー。",
    sourceIds: ["mdn-aspect-ratio", "wcag-reflow"],
  },
  {
    id: "media-alt-and-label-with-icon",
    themeId: "54",
    title:
      "装飾以外のアイコンに accessible name（aria-label / 可視ラベル / contentDescription）を必須化",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["eslint jsx-a11y", "axe-core"],
      "web-mobile": ["axe 390px"],
      ios: ["Accessibility Audit", "VoiceOver ラベル併記ルール"],
      android: ["Accessibility Scanner", "contentDescription lint"],
    },
    rationale: "名前の有無は自動検知できる。ラベル文言の適切さは UX ライティングレビュー。",
    sourceIds: ["wcag-name-role-value", "android-a11y-apps"],
  },
];
