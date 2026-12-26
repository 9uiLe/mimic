import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "no-launch-permission-prompt",
    themeId: "12",
    title: "初回起動直後に OS 権限ダイアログを出さない（価値提示の後に pre-permission へ）",
    platforms: ["web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-mobile": ["起動フローの E2E ステップ上限"],
      ios: ["UIApplicationLaunch 直後の requestAuthorization 検査", "SwiftLint"],
      android: ["onCreate 直後の permission request 検査", "Android Lint"],
    },
    rationale:
      "ライフサイクル内の権限呼び出し位置は静的に縛れる。タイミングの納得感はコピーと文脈のレビューが必要。",
    sourceIds: ["nng-heuristics", "apple-hig", "material-3"],
  },
];
