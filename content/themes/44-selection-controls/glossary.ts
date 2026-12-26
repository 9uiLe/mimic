import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "selection-controls",
    ja: "選択コントロール（Selection Controls）",
    en: "Selection controls",
    definition:
      "チェックボックス、ラジオ、スイッチ、セグメンテッドなど、選択やオン・オフを操作する部品の総称。",
    relatedIds: ["immediate-vs-deferred-commit", "checkbox-indeterminate"],
    themeIds: ["44"],
  },
  {
    id: "checkbox-indeterminate",
    ja: "中間状態（Indeterminate / Mixed State）",
    en: "Indeterminate state",
    definition: "親チェックボックスで子の一部だけが選ばれた状態。チェックではなく横線で示す。",
    relatedIds: ["selection-controls"],
    themeIds: ["44"],
  },
  {
    id: "immediate-vs-deferred-commit",
    ja: "即時反映と遅延反映",
    en: "Immediate vs deferred commit",
    definition:
      "操作時点で反映されるか、送信・保存まで保留されるか。スイッチは即時、チェックボックスは遅延が基本。",
    relatedIds: ["selection-controls"],
    themeIds: ["44"],
  },
  {
    id: "selection-segmented-control",
    ja: "セグメンテッドコントロール（Segmented Control）",
    en: "Segmented control",
    definition: "2〜4個の短い排他的選択肢を横一列に並べ、全体が見える切り替え UI。",
    relatedIds: ["selection-controls"],
    themeIds: ["44"],
  },
  {
    id: "control-hit-expansion",
    ja: "当たり判定の拡張（Hit Area Expansion）",
    en: "Hit area expansion",
    definition: "見た目の印が小さくても、ラベルを含む行全体を 44pt 以上のタップ対象にすること。",
    relatedIds: ["target-size", "selection-controls"],
    themeIds: ["44"],
  },
];
