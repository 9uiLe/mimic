import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "selection-row-hit-44",
    themeId: "44",
    title: "選択コントロールの行全体を 44pt 以上のタップ対象にする",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Playwright getBoundingClientRect"],
      "web-mobile": ["axe target-size"],
      ios: ["Accessibility Inspector"],
      android: ["Compose UI Test"],
    },
    rationale: "16px の印だけでは押し損ねが増える。ラベルクリックでもトグルする。",
    sourceIds: ["wcag-target-size-minimum", "material-3-checkbox"],
  },
  {
    id: "switch-no-save-button",
    themeId: "44",
    title: "即時反映のスイッチ付近に不要な保存ボタンを置かない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["レビュー", "画面構造の走査"],
      "web-mobile": ["レビュー"],
      ios: ["レビュー"],
      android: ["レビュー"],
    },
    rationale: "切り替えた時点で反映される期待と保存ボタンが矛盾する。",
    sourceIds: ["material-3-switch", "apple-hig-accessibility"],
  },
];
