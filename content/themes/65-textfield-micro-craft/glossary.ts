import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "field-message-slot",
    ja: "メッセージスロット（領域予約）",
    en: "Field message slot",
    definition:
      "helper / error 用の最小高さを常に確保し、文言出現でフォーム全体が縦に跳ねないようにする領域。",
    relatedIds: ["helper-text", "inline-validation"],
    themeIds: ["65", "43"],
  },
  {
    id: "validation-reward-punish",
    ja: "早く褒め遅く叱る検証",
    en: "Reward early, punish late",
    definition: "初回は blur まで待ち、エラー表示後は入力で随時解除（reward early, punish late）。",
    relatedIds: ["validation-on-blur", "inline-validation"],
    themeIds: ["65", "43"],
  },
  {
    id: "caret-position-restore",
    ja: "キャレット位置復元",
    en: "Caret position restore",
    definition:
      "値の再注入やマスク適用後も selectionStart/End を記録して戻し、入力の連続性を壊さない。",
    relatedIds: ["text-field"],
    themeIds: ["65"],
  },
  {
    id: "clear-focus-retention",
    ja: "クリア後フォーカス維持",
    en: "Clear focus retention",
    definition: "クリアボタン押下後も入力欄にフォーカスを残し、キーボードを閉じさせない。",
    relatedIds: ["field-clear-button"],
    themeIds: ["65", "43"],
  },
  {
    id: "input-font-16px",
    ja: "入力 16px 下限",
    en: "16px input font floor",
    definition:
      "iOS Safari がフォーカス時にズームしないよう font-size を 16px 以上にする実務ルール。",
    relatedIds: ["text-field"],
    themeIds: ["65", "43"],
  },
  {
    id: "focus-within-ring",
    ja: "focus-within リング",
    en: "Focus-within ring",
    definition:
      "ラッパーに :focus-within で外側リングを描き、内側 input の outline を無効化するパターン。",
    relatedIds: ["text-field"],
    themeIds: ["65"],
  },
  {
    id: "disabled-vs-readonly",
    ja: "disabled と readonly の使い分け",
    en: "Disabled vs readonly",
    definition:
      "readonly は値を読めてフォーカス可能、disabled は送信もフォーカスも原則不可。理由を補助文で示す。",
    relatedIds: ["text-field", "button-states"],
    themeIds: ["65", "43"],
  },
];
