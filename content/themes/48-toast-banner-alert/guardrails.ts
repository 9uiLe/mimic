import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "feedback-no-actionable-error-toast",
    themeId: "48",
    title: "修正必須エラーを自動消滅トーストに出さない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Toast API 型（error 除外）", "Lint"],
      "web-mobile": ["Toast API 型"],
      ios: ["ToastTone に error なし"],
      android: ["Snackbar 用途 lint"],
    },
    rationale:
      "actionable-error は InlineAlert または Banner へ。2秒トーストは読み切れず対処不能になる。",
    sourceIds: ["material-3-snackbar", "wcag-name-role-value"],
  },
  {
    id: "toast-min-duration-4s",
    themeId: "48",
    title: "トースト表示は最低4秒（Undo付きは5秒）かつ文字数に応じて延長",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["ToastManager 単体テスト"],
      "web-mobile": ["ToastManager"],
    },
    rationale: "T_ms = clamp(4000, 2000 + chars*80, 8000) で読了時間を確保する。",
    sourceIds: ["material-3-snackbar", "wcag-22"],
  },
];
