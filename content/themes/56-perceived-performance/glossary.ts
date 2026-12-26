import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "perceived-performance",
    ja: "知覚パフォーマンス",
    en: "Perceived Performance",
    definition:
      "実測レイテンシではなく、ユーザーが主観的に感じる速さ・軽快さ。体感ゼロに近づける設計が目的。",
    relatedIds: ["doherty-threshold", "optimistic-ui", "skeleton-screen-cls"],
    themeIds: ["56"],
  },
  {
    id: "doherty-threshold",
    ja: "ドハティの閾値",
    en: "Doherty Threshold",
    definition:
      "システム応答が約 400ms 以下だと対話が途切れず生産性が上がるとされる経験則。Nielsen の 0.1s / 1s / 10s 帯と併用して設計する。",
    relatedIds: ["perceived-performance", "optimistic-ui"],
    themeIds: ["56"],
  },
  {
    id: "optimistic-ui",
    ja: "楽観的UI",
    en: "Optimistic UI",
    definition:
      "成功を見込んで先にクライアント表示を更新し、失敗時のみロールバックする手法。不可逆操作には使わない。",
    relatedIds: ["perceived-performance", "optimistic-rollback-invariant"],
    themeIds: ["56"],
  },
  {
    id: "cumulative-layout-shift-cls",
    ja: "累積レイアウトシフト（CLS）",
    en: "Cumulative Layout Shift",
    definition:
      "読み込み中に要素が動いて誤タップを誘発する指標。impact fraction × distance fraction の和。0.1 以下が良好。",
    relatedIds: ["skeleton-screen-cls", "perceived-performance"],
    themeIds: ["56"],
  },
  {
    id: "skeleton-screen-cls",
    ja: "スケルトンスクリーン",
    en: "Skeleton Screen",
    definition:
      "最終レイアウトと同じ高さ・形状のプレースホルダーを先に出し、スピナー待ちと CLS を減らす手法。",
    relatedIds: ["cumulative-layout-shift-cls", "perceived-performance"],
    themeIds: ["56"],
  },
  {
    id: "optimistic-rollback-invariant",
    ja: "楽観更新のロールバック不変条件",
    en: "Optimistic Rollback Invariant",
    definition:
      "楽観更新前の状態 S0 を保持し、API 失敗時は必ず S0 に戻すこと。成功確定まで不可逆操作と混在させない。",
    relatedIds: ["optimistic-ui", "perceived-performance"],
    themeIds: ["56"],
  },
];
