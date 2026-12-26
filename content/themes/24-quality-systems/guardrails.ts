import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "quality-lint-before-human-style",
    themeId: "24",
    title: "PR でトークン・A11y・余白を人が指摘する前に Lint / CI で弾く",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["bun run quality:check", "Stylelint", "axe-core"],
      "web-mobile": ["Playwright 390px", "axe-core"],
      ios: ["SwiftLint", "Accessibility Audit"],
      android: ["Android Lint", "Compose UI Test"],
    },
    rationale: "機械層で下位品質を0秒拒否し、批評に認知資源を回す。",
    sourceIds: ["wcag-contrast-minimum", "material-3"],
  },
  {
    id: "visual-regression-required",
    themeId: "24",
    title: "UI 変更にライト/ダークまたは最大文字サイズの視覚回帰スナップショットを含める",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    threshold: {
      "web-desktop": "1280px 幅スナップショット差分",
      "web-mobile": "390px + 200% zoom",
      ios: "Dynamic Type 最大サイズ",
      android: "fontScale 1.3",
    },
    tools: {
      "web-desktop": ["Playwright screenshot", "design:gate"],
      "web-mobile": ["Playwright", "Percy 等"],
      ios: ["XCUIScreenshot", "Snapshot テスト"],
      android: ["Compose screenshot", "Paparazzi"],
    },
    rationale: "ピクセル差分は検知できるが、改善か劣化かは人が承認する。",
    sourceIds: ["nng-heuristics", "apple-hig-accessibility"],
  },
] satisfies GuardrailRule[];
