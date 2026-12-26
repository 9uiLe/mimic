import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "paywall",
    ja: "ペイウォール",
    en: "Paywall",
    definition: "有料機能の手前で購入やトライアル開始を案内する画面。価値説明と条件提示を兼ねる。",
    relatedIds: ["free-trial-auto-renewal", "price-anchoring"],
    themeIds: ["32"],
  },
  {
    id: "free-trial-auto-renewal",
    ja: "無料トライアルと自動更新",
    en: "Free Trial & Auto-Renewal",
    definition:
      "一定期間無料のあと、解約しなければ有料へ自動切り替わる仕組み。開始前に更新日と金額を示すことが前提。",
    relatedIds: ["paywall", "cancellation-flow"],
    themeIds: ["32"],
  },
  {
    id: "price-anchoring",
    ja: "価格アンカリング",
    en: "Price Anchoring",
    definition:
      "先に見せた価格が基準になり、その後の価格の感じ方が変わる効果。誤解を招かない換算が条件。",
    relatedIds: ["paywall"],
    themeIds: ["32"],
  },
  {
    id: "cancellation-flow",
    ja: "解約フロー",
    en: "Cancellation Flow",
    definition: "解約までの手順。わざと手順を増やすスラッジは代表的なダークパターン。",
    relatedIds: ["sludge", "retention-offer"],
    themeIds: ["32"],
  },
  {
    id: "retention-offer",
    ja: "引き止めオファー",
    en: "Retention Offer",
    definition:
      "解約しようとした人に割引や一時停止を提案すること。断る選択肢が同じくらい明確なら成立する。",
    relatedIds: ["cancellation-flow"],
    themeIds: ["32"],
  },
  {
    id: "involuntary-churn",
    ja: "involuntary churn",
    en: "Involuntary Churn",
    definition: "支払い失敗など本人の意思によらない離脱。カード更新案内などで減らせる。",
    relatedIds: ["free-trial-auto-renewal"],
    themeIds: ["32"],
  },
];
