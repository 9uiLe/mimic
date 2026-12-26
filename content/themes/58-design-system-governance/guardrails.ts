import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "deprecated-api-ratchet",
    themeId: "58",
    title: "非推奨コンポーネントの新規利用をラチェットで禁止する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["ESLint no-restricted-imports", "AST ベースライン"],
      "web-mobile": ["同左"],
      ios: ["Swift deprecated 警告カウント"],
      android: ["Lint @Deprecated 参照"],
    },
    rationale: "既存は許容し新規 PR だけ止めることで、移行中も開発を止めない。",
    sourceIds: ["nathan-curtis-ds-team-models", "material-3"],
  },
  {
    id: "adoption-rate-dashboard",
    themeId: "58",
    title: "採用率と生トークン逸脱を週次で AST 集計する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["ts-morph 集計"],
      "web-mobile": ["同左"],
      ios: ["swift-syntax カウント"],
      android: ["detekt / PSI"],
    },
    rationale: "数値が見えないとシャドーフォークとドリフトに気づけない。",
    sourceIds: ["design-tokens-w3c-community", "material-3"],
  },
  {
    id: "sunset-only-at-zero-legacy",
    themeId: "58",
    title: "残存参照 0 と非推奨期間満了のあとだけ Sunset する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["CI 利用カウント"],
      "web-mobile": ["CI 利用カウント"],
      ios: ["ビルド警告 0"],
      android: ["Lint 0"],
    },
    rationale: "予告なき削除は信頼を失い、機能チームの無断フォークを誘発する。",
    sourceIds: ["nathan-curtis-ds-team-models", "design-tokens-w3c-community"],
  },
];
