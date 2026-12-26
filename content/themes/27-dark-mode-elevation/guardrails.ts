import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "darkmode-ban-hardcoded-pure-white-black",
    themeId: "27",
    title: "コンポーネント内の #000 / #fff / Color.white 直書きを禁止する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "CSS/TSX の hex と named color を Stylelint で禁止",
      "web-mobile": "同上 + prefers-color-scheme トークン参照",
      ios: "SwiftLint custom_rules で Color.white / .black を禁止",
      android: "detekt + Lint で Color.White / 0xFF 直書きを禁止",
    },
    tools: {
      "web-desktop": ["Stylelint", "ESLint"],
      "web-mobile": ["Stylelint", "Playwright color-scheme: dark"],
      ios: ["SwiftLint", "swift-snapshot-testing .dark"],
      android: ["detekt", "Compose UI Test", "Android Lint"],
    },
    rationale:
      "直書き色は静的に拾える。セマンティックトークンへの置換は役割判断が要るため部分的な自動修正に留める。",
    sourceIds: ["material-3-dark-theme", "apple-hig-dark-mode"],
  },
  {
    id: "darkmode-surface-level-tokens",
    themeId: "27",
    title: "面の階層は base / subtle / elevated の3段トークンで表現する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["デザイントークン JSON 検証", "design:gate"],
      "web-mobile": ["同上", "Playwright スナップショット dark"],
      ios: ["SurfaceLevel 列挙", "Xcode Asset Catalog 監査"],
      android: ["Material colorScheme.surfaceContainer*", "Compose preview"],
    },
    rationale:
      "トークン参照の有無は検査できるが、心地よい輝度差とハレーション感は視覚レビューが必要。",
    sourceIds: ["material-3-elevation", "material-3-dark-theme", "wcag-contrast-minimum"],
  },
] satisfies GuardrailRule[];
