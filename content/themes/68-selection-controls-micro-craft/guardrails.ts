import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "selection-micro-hit-44",
    themeId: "68",
    title: "チェック・ラジオ行のヒット領域は 44px 以上（label で包む）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["axe target-size"],
      "web-mobile": ["axe target-size"],
      ios: ["Inspector"],
      android: ["Accessibility Scanner"],
    },
    rationale: "18px の箱だけでは押し損ねとデッドゾーンが増える。",
    sourceIds: ["wcag-target-size-minimum"],
  },
  {
    id: "segmented-no-bold-shift",
    themeId: "68",
    title: "Segmented 選択でコントロール幅が揺れない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: { "web-desktop": ["選択前後の幅計測"], "web-mobile": ["選択前後の幅計測"] },
    rationale: "太字化で文字幅が変わると隣 UI が横に動き落ち着かない。",
    sourceIds: ["mdn-focus-visible"],
  },
  {
    id: "selection-focus-visible",
    themeId: "68",
    title: "選択コントロールは :focus-visible でキーボードリングを消さない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: { "web-desktop": ["axe", "Tab 走査"], "web-mobile": ["外付けキーボード Tab"] },
    rationale: "outline:none のみはキーボード利用者が現在位置を失う。",
    sourceIds: ["mdn-focus-visible"],
  },
];
