import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "affordance-interactive-has-role",
    themeId: "06",
    title: "クリック・タップ処理がある要素は button/link など適切なロールとフォーカス可能にする",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["axe-core button-name", "Playwright role 検査"],
      "web-mobile": ["axe-core", "Playwright"],
      ios: ["Xcode Accessibility Audit", "SwiftLint"],
      android: ["Android Lint", "Compose UI Test"],
    },
    rationale: "div への onClick などは検知し role 付与で改善できる。押せそうに見えるかは別問題。",
    sourceIds: ["wcag-name-role-value", "nng-heuristics"],
  },
  {
    id: "affordance-minimum-hit-target",
    themeId: "06",
    title: "操作対象のヒットターゲットはプラットフォーム最小寸法を満たす",
    platforms: ["web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    threshold: {
      "web-mobile": "24×24 CSS px（下限）/ 44 CSS px 推奨",
      ios: "44×44 pt",
      android: "48×48 dp",
    },
    tools: {
      "web-mobile": ["axe-core target-size", "Playwright bounding box"],
      ios: ["performAccessibilityAudit(.hitRegion)", "XCUITest"],
      android: ["Compose UI Test", "Accessibility Scanner"],
    },
    rationale: "寸法は測れる。contentShape や padding 拡張で多くは機械的に改善できる。",
    sourceIds: ["wcag-target-size-minimum", "apple-hig-buttons", "material-3"],
  },
  {
    id: "affordance-disabled-explains-why",
    themeId: "06",
    title: "無効化された主操作には理由が分かる説明（ラベル・ヒント）を付ける",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["disabled + aria-describedby 検査", "コンポーネント API レビュー"],
      "web-mobile": ["Playwright"],
      ios: ["XCUITest accessibilityLabel"],
      android: ["Compose semantics"],
    },
    rationale:
      "説明の有無は一部検査できるが、文言の適切さは人が書く。false affordance 防止に必須。",
    sourceIds: ["nng-heuristics", "wcag-name-role-value"],
  },
];
