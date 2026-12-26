import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "text-field",
    ja: "テキストフィールド（Text Field）",
    en: "Text field",
    definition: "1行の文字を入力する欄。複数行はテキストエリア（Text Area）と呼ぶ。",
    relatedIds: ["top-aligned-label", "validation-on-blur"],
    themeIds: ["43"],
  },
  {
    id: "top-aligned-label",
    ja: "トップラベル（Top-aligned Label）",
    en: "Top-aligned label",
    definition:
      "入力欄の上に常に表示するラベル。入力中も消えず、プレースホルダーの代わりにしない。",
    relatedIds: ["text-field", "helper-text"],
    themeIds: ["43"],
  },
  {
    id: "validation-on-blur",
    ja: "ブラー時検証（Validation on Blur）",
    en: "Validation on blur",
    definition:
      "フォーカスが外れた時点で入力を検証し、入力途中の未完成値を誤りとして示さない方式。",
    relatedIds: ["inline-validation", "text-field"],
    themeIds: ["43"],
  },
  {
    id: "inline-validation",
    ja: "インライン検証（Inline Validation）",
    en: "Inline validation",
    definition: "送信前に欄ごとに結果を示す検証。エラー文は原因と直し方を書く。",
    relatedIds: ["validation-on-blur"],
    themeIds: ["43"],
  },
  {
    id: "helper-text",
    ja: "補助文 / ヘルパーテキスト（Helper Text）",
    en: "Helper text",
    definition: "入力欄の下に置く補足。用途・形式・上限を入力前から伝え、エラー時は置き換える。",
    relatedIds: ["top-aligned-label"],
    themeIds: ["43"],
  },
  {
    id: "field-clear-button",
    ja: "クリアボタン（Clear Button）",
    en: "Clear button",
    definition: "入力を一度に消すボタン。当たり判定は 44pt 以上を確保する。",
    relatedIds: ["text-field", "target-size"],
    themeIds: ["43"],
  },
];
