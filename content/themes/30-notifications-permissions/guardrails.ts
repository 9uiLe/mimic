import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "no-cold-launch-os-permission",
    themeId: "30",
    title: "起動シーケンスから OS 権限 API の直接呼び出しを除外する",
    platforms: ["ios", "android", "web-mobile"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      ios: ["SwiftLint カスタムルール", "モジュール境界テスト"],
      android: ["Lint / アーキテクチャテスト", "起動トレース"],
      "web-mobile": ["ESLint 静的解析", "E2E 起動フロー"],
    },
    rationale:
      "起動直後の連続リクエストは反射的拒否を招き、iOS では再許可が困難になる。呼び出し箇所は検知できるが、正しい文脈は人が設計する。",
    sourceIds: ["apple-user-notifications", "apple-requesting-permission"],
  },
  {
    id: "preprompt-before-system-dialog",
    themeId: "30",
    title: "OS ダイアログ前にプレプロンプトと「今はしない」による保留を用意する",
    platforms: ["ios", "android", "web-desktop", "web-mobile"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      ios: ["UI テスト", "スナップショットテスト"],
      android: ["Compose UI Test", "Espresso"],
      "web-desktop": ["Playwright", "コンポーネントテスト"],
      "web-mobile": ["Playwright 390px"],
    },
    rationale: "フロー順序はテストで固定できるが、文言の納得感は文脈と実験が必要。",
    sourceIds: ["apple-requesting-permission", "mdn-notifications-api"],
  },
];
