import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "ai-approve-before-persist",
    themeId: "35",
    title: "AI の提案は人が承認するまで保存・送信しない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["ユニットテストで状態遷移を検査", "E2E で承認前の API 呼び出しを禁止"],
      "web-mobile": ["Playwright で承認ボタンなしの保存導線を検査"],
      ios: ["View テストで approved 以外が persist を呼ばないことを確認"],
      android: ["Compose テストで SuggestionState と副作用の分離を確認"],
    },
    rationale:
      "保存処理を承認済み状態に限定すれば、誤った生成結果の永続化を機械的に防げる。表現の適切さは別途人が判断する。",
    sourceIds: ["microsoft-hax-ai", "nng-heuristics", "apple-hig-alerts"],
  },
];
