import type { GuardrailRule } from "../../../schema/guardrail";

export const rules = [
  {
    id: "heart-experiment-guardrail",
    themeId: "21",
    title: "UX 施策の実験定義に HEART 軸とガードレール指標をセットで記載する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    threshold: {
      "web-desktop": "Goal→Signal→Metric と max_regression 閾値",
      "web-mobile": "誤タップ起動を Engagement から除外",
      ios: "通知OFF率を Happiness ガードレールに含める",
      android: "Play Vitals と通知チャネル別オプトアウト",
    },
    tools: {
      "web-desktop": ["実験 YAML スキーマ検証", "Looker / Amplitude"],
      "web-mobile": ["RUM", "A/B プラットフォーム"],
      ios: ["Firebase A/B", "App Store Connect"],
      android: ["Firebase", "Play Console"],
    },
    rationale: "スキーマ欠落は CI で弾けるが、指標の妥当性は人が決める。",
    sourceIds: ["google-heart-framework", "nng-heuristics"],
  },
  {
    id: "no-vanity-kpi-alone",
    themeId: "21",
    title: "PV・CTR・起動数だけを単独成功指標にしない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "impossible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["ダッシュボードレビュー", "OKR テンプレ"],
      "web-mobile": ["同上"],
      ios: ["同上"],
      android: ["同上"],
    },
    rationale: "グッドハートの罠は定義レビューで防ぐ。数式検知は不可能。",
    sourceIds: ["google-heart-framework"],
  },
] satisfies GuardrailRule[];
