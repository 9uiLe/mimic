import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "focus-ring-never-removed-without-replacement",
    themeId: "57",
    title: "outline: none 単体禁止。:focus-visible で代替リングを必ず定義する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Stylelint focus-visible", "axe focus-order"],
      "web-mobile": ["Playwright Tab/Esc"],
      ios: ["Accessibility Inspector", "Full Keyboard Access"],
      android: ["TalkBack", "Keyboard navigation tests"],
    },
    rationale:
      "フォーカスを消すとキーボード・Switch Control 利用者が現在地を失う。リングは contrast >= 3:1 と十分な輪郭面積が必要。",
    sourceIds: ["wcag-focus-visible", "w3c-aria-practices-keyboard"],
  },
  {
    id: "modal-focus-trap-and-return",
    themeId: "57",
    title: "モーダルはフォーカストラップし、閉じたらトリガーへ復帰する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Playwright activeElement", "inert / dialog"],
      "web-mobile": ["Playwright 390px"],
      ios: ["XCUITest sheet dismissal"],
      android: ["Compose UI Test Dialog"],
    },
    rationale: "背面操作やフォーカス迷子は WCAG 2.4.3 と実害事故の両方に直結する。",
    sourceIds: ["wcag-name-role-value", "w3c-aria-practices-keyboard"],
  },
  {
    id: "reversible-actions-use-undo",
    themeId: "57",
    title: "取り消せる破壊的操作は確認モーダルより Undo トースト＋コマンドスタック",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "impossible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["PR 設計レビュー"],
      "web-mobile": ["PR 設計レビュー"],
      ios: ["UndoManager 連携レビュー"],
      android: ["Snackbar Action 設計レビュー"],
    },
    rationale:
      "確認の乱発は habituation を生む。機械化できるのは Undo 深さとショートカット衝突検知まで。",
    sourceIds: ["nng-heuristics", "w3c-aria-practices-keyboard"],
  },
];
