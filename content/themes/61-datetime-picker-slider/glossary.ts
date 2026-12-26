import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "date-picker-purpose-fit",
    ja: "日付入力の用途適合（Purpose Fit）",
    en: "Date picker purpose fit",
    definition:
      "遠い既知の日付（生年月日）は数値／ホイール、近い相対日付（予約）はカレンダーで選ぶ使い分け。",
    relatedIds: ["range-picker-invariant"],
    themeIds: ["61"],
  },
  {
    id: "range-picker-invariant",
    ja: "レンジピッカーの不変条件",
    en: "Range picker invariant",
    definition: "数値・日付の範囲で start <= end（または low <= high - minGap）を常に保つ規則。",
    relatedIds: ["date-picker-purpose-fit", "slider-step-quantization"],
    themeIds: ["61"],
  },
  {
    id: "slider-step-quantization",
    ja: "ステップ量子化（Snapping）",
    en: "Step quantization",
    definition:
      "ポインタ座標から得た連続値を意味のある刻み幅（500円、5分など）へ丸めて吸着させる処理。",
    relatedIds: ["slider-hit-target", "value-readout-tabular"],
    themeIds: ["61"],
  },
  {
    id: "slider-hit-target",
    ja: "スライダーの当たり判定分離",
    en: "Slider hit target separation",
    definition: "ツマミの見た目 20〜24pt と別に、操作領域を 44pt 以上確保する設計。",
    relatedIds: ["slider-step-quantization"],
    themeIds: ["61"],
  },
  {
    id: "value-readout-tabular",
    ja: "値の読み出し（tabular-nums）",
    en: "Value readout (tabular nums)",
    definition:
      "ドラッグ中の数値を常時表示し、等幅数字でレイアウトが左右に揺れないようにする表示規則。",
    relatedIds: ["slider-hit-target"],
    themeIds: ["61"],
  },
];
