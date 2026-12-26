import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "toast-mc-min-duration-4s",
    themeId: "71",
    title: "自動消去トーストの表示は4秒未満にしない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: { "web-desktop": ["定数・CSS animation 時間"], "web-mobile": ["同左"] },
    rationale: "短すぎると読み始める前に消え、通知が失敗する。",
    sourceIds: ["toast-snackbar"],
  },
  {
    id: "toast-mc-stack-max-three",
    themeId: "71",
    title: "同時に見えるトーストは3枚を超えない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: { "web-desktop": ["DOM カウント"], "web-mobile": ["DOM カウント"] },
    rationale: "積み上げは作業面を覆い、通知が操作を止める。",
    sourceIds: ["toast-snackbar"],
  },
];
