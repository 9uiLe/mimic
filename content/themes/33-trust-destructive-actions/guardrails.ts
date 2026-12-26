import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "irreversible-delete-typed-confirm",
    themeId: "33",
    title: "元に戻せないアカウント削除では、確認文言の再入力を要求する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": [
        "E2E で deleteAccount 導線と確認フィールドを検査",
        "Playwright codegen レビュー",
      ],
      "web-mobile": ["Playwright で破壊的フローと disabled 状態を確認"],
      ios: ["SwiftUI の confirmationDialog と TextField 連動を UI テスト"],
      android: ["Compose で破壊的ダイアログと入力バリデーションを UI Test"],
    },
    rationale:
      "入力必須と destructive ロールの有無はコードから追える。操作が本当に不可逆か、どの文言を求めるかは設計判断が必要。",
    sourceIds: ["apple-hig-alerts", "material-3-dialogs", "wcag-name-role-value"],
  },
];
