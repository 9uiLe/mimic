import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  { id: "inset-divider", ja: "インセット区切り線", en: "Inset divider", definition: "区切り線をテキスト開始位置から引き、最終行は消す。", relatedIds: ["list-row-anatomy"], themeIds: ["67", "46"] },
  { id: "tabular-numeric-column", ja: "数値列の tabular-nums", en: "Tabular numeric column", definition: "金額を右揃えし等幅数字で桁を縦に揃える。", relatedIds: ["typography"], themeIds: ["67"] },
  { id: "scroll-linked-header-shadow", ja: "スクロール連動のヘッダー影", en: "Scroll-linked header shadow", definition: "scrollTop>0 のときだけ sticky ヘッダー下に影を出す。", relatedIds: ["list-row-anatomy"], themeIds: ["67"] },
  { id: "row-action-reservation", ja: "行末アクションの領域予約", en: "Row action reservation", definition: "ホバー表示は opacity のみで幅を先に確保し横ズレを防ぐ。", relatedIds: ["list-row-anatomy"], themeIds: ["67"] },
  { id: "row-tap-separation", ja: "行タップと内側操作の分離", en: "Row tap separation", definition: "行の遷移とスイッチ・メニューは別ヒット領域に分ける。", relatedIds: ["list-row-anatomy"], themeIds: ["67", "46"] },
  { id: "flex-min-width-zero", ja: "min-width: 0", en: "Flex min-width zero", definition: "フレックス子を縮め可能にし ellipsis を効かせる。", relatedIds: ["list-row-anatomy"], themeIds: ["67"] },
  { id: "skeleton-row-height-match", ja: "スケルトン行の高さ一致", en: "Skeleton row height match", definition: "読み込み前後で行高を同じにし CLS を防ぐ。", relatedIds: ["perceived-performance"], themeIds: ["67", "56"] },
  { id: "zebra-stripe-when", ja: "ゼブラストライプの条件", en: "When to use zebra stripes", definition: "横に長く読む表だけ薄い縞を検討し、短いリストでは避ける。", relatedIds: ["list-row-anatomy"], themeIds: ["67"] },
];