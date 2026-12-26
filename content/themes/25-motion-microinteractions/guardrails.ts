import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "motion-duration-cap",
    themeId: "25",
    title: "高頻度操作のアニメーション duration を 300ms 以内（目安 150〜220ms）に収める",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "--duration-fast / --duration-slow トークン準拠",
      "web-mobile": "タップ直後のフィードバック 220ms 以内",
      ios: "UIKit/SwiftUI の短い ease-out",
      android: "MotionDurationScale トークン",
    },
    tools: {
      "web-desktop": ["bun run validate", "CSS 静的解析"],
      "web-mobile": ["同上", "Lighthouse"],
      ios: ["SwiftLint カスタム", "Instruments"],
      android: ["Lint", "Compose テスト"],
    },
    rationale: "直書き秒数は Lint で拾えるが、心地よさは実機レビューが必要。",
    sourceIds: ["mdn-prefers-reduced-motion", "apple-hig-motion"],
  },
  {
    id: "sheet-hidden-inert",
    themeId: "25",
    title: "オフスクリーンのシート・モーダルは inert / aria-hidden でフォーカスを閉じる",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Playwright Tab 走査", "axe-core"],
      "web-mobile": ["Playwright", "手動キーボードなし Tab（フォーカス順）"],
      ios: ["VoiceOver フォーカス", "XCUITest"],
      android: ["TalkBack", "Compose semantics"],
    },
    rationale: "translateY だけの非表示は Tab 漏れの典型。属性検査で partial 検知。",
    sourceIds: ["mdn-prefers-reduced-motion", "wcag-focus-visible"],
  },
] satisfies GuardrailRule[];
