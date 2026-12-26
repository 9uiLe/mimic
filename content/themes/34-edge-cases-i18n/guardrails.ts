import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "i18n-no-forced-single-line-clip",
    themeId: "34",
    title: "本文ラベルに nowrap と固定幅の組み合わせで情報を欠損させない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "partial",
    tools: {
      "web-desktop": ["Stylelint カスタムルール", "Playwright 疑似ローカライズ幅"],
      "web-mobile": ["Playwright 320px + 長文フィクスチャ"],
      ios: ["SwiftLint で lineLimit(1) 検出", "Dynamic Type 最大のスナップショット"],
      android: ["Compose UI Test + fontScale 2.0", "Lint"],
    },
    rationale:
      "nowrap と overflow:hidden の組み合わせは静的に見つけやすい。省略が許容かどうかは文脈次第で自動判定できない。",
    sourceIds: ["wcag-reflow", "wcag-resize-text", "apple-hig-typography"],
  },
];
