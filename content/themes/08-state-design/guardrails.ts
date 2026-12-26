import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "state-exhaustive-handling",
    themeId: "08",
    title: "データ UI の状態（loading / empty / error / success）は網羅的に分岐する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["TypeScript exhaustive switch", "コンポーネント状態マトリクス"],
      "web-mobile": ["TypeScript exhaustive switch"],
      ios: ["Swift enum switch", "XCUITest 状態遷移"],
      android: ["Kotlin sealed when", "Compose UI Test"],
    },
    rationale: "未処理状態は型とテストで検出できる。各状態の文言・レイアウトは人が設計する。",
    sourceIds: ["nng-heuristics", "wcag-name-role-value"],
  },
  {
    id: "state-no-raw-error-strings",
    themeId: "08",
    title: "ユーザー向け画面に生の API エラー文字列やスタックトレースを出さない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "partial",
    tools: {
      "web-desktop": ["Lint（UserFacingError 層）", "スナップショット"],
      "web-mobile": ["Playwright エラー画面スナップショット"],
      ios: ["XCUITest", "単体テスト"],
      android: ["Compose UI Test"],
    },
    rationale:
      "典型パターンは静的解析とスナップショットで疑わしい。適切な文言はライティングレビュー。",
    sourceIds: ["apple-hig-alerts", "material-3-dialogs"],
  },
  {
    id: "state-empty-error-snapshots",
    themeId: "08",
    title: "Empty・Error・Loading の代表画面をビジュアル回帰テストに含める",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Playwright E2E", "デモ contract テスト"],
      "web-mobile": ["Playwright E2E"],
      ios: ["XCUITest スナップショット"],
      android: ["Compose screenshotTest"],
    },
    rationale:
      "理想状態だけのテストは状態設計の退化を見逃す。機械は描画の有無を検証し、質はレビュー。",
    sourceIds: ["nng-heuristics", "material-3-dialogs"],
  },
];
