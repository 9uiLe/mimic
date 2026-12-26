import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "field-visible-label",
    themeId: "43",
    title: "すべての入力欄に、入力中も消えないラベルを関連づける",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["axe label", "associated label/for"],
      "web-mobile": ["axe label"],
      ios: ["Accessibility Inspector label"],
      android: ["TalkBack label"],
    },
    rationale:
      "プレースホルダーだけでは入力開始後に意味が消える。label 要素または aria-labelledby が必要。",
    sourceIds: ["wcag-name-role-value", "wcag-error-identification", "mdn-input-element"],
  },
  {
    id: "field-min-height-44",
    themeId: "43",
    title: "入力枠の高さは H_field = max(44pt, lineHeight + 2×padY) を満たす",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["Playwright bounding box"],
      "web-mobile": ["Playwright 390px"],
      ios: ["frame minHeight 44"],
      android: ["heightIn min 48.dp"],
    },
    rationale: "タップとフォーカスの当たり判定を確保する。",
    sourceIds: ["wcag-target-size-minimum", "apple-hig-accessibility"],
  },
];
