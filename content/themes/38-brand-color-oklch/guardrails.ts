import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "brand-filled-cta-unique",
    themeId: "38",
    title: "1画面のブランド色塗りボタンは原則1つに絞る",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Playwright で filled / prominent ボタンの強調色面積をカウント"],
      "web-mobile": ["Playwright 390px で同様にカウント"],
      ios: ["SwiftUI Preview のスクリーンショットレビュー", "XCUITest"],
      android: ["Compose UI Test", "スクリーンショットレビュー"],
    },
    rationale:
      "塗りボタンの個数は数えられる。キャンペーン画面のように意図的に複数にする場合の判断は人が行う。",
    sourceIds: ["material-3-color", "nng-visual-hierarchy"],
  },
  {
    id: "semantic-color-tokens",
    themeId: "38",
    title: "画面の色は役割名トークン経由で指定し、生の色値を直書きしない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "partial",
    tools: {
      "web-desktop": ["Stylelint カスタムルール", "静的解析で hex / rgb 直書きを検出"],
      "web-mobile": ["Stylelint", "ビルド時トークン検査"],
      ios: ["アセットカタログ名の Lint", "SwiftLint"],
      android: ["Compose MaterialTheme.colorScheme の使用検査"],
    },
    rationale:
      "直書きの色は検出できる。近いトークンへの置換は候補提示までで、役割の選択は設計判断。",
    sourceIds: ["material-3-color", "mdn-color-mix"],
  },
  {
    id: "brand-status-hue-separation",
    themeId: "38",
    title: "ブランド色と危険・成功の状態色は色相で見分けられる",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["OKLCH 色相差の計算スクリプト", "axe-core"],
      "web-mobile": ["OKLCH 色相差の計算スクリプト"],
      ios: ["アセットカタログの色相レビュー"],
      android: ["MaterialTheme の colorScheme 差分レビュー"],
    },
    rationale: "色相の近さは測れる。文脈上の意味やブランドの赤の例外は人が判断する。",
    sourceIds: ["wcag-use-of-color", "material-3-color"],
  },
];
