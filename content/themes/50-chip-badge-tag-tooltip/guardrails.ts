import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "chip-tag-shape-separation",
    themeId: "50",
    title: "Chip（ピル・枠・44ptヒット）と Tag（小角丸・非操作）を型と形状で分離",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["DSTag に onClick 禁止 lint"],
      "web-mobile": ["コンポーネント分離"],
      ios: ["DSTag に action なし"],
      android: ["Tag composable 操作不可"],
    },
    rationale: "同じ見た目は偽アフォーダンス。radius 9999 vs 4〜6、interactive フラグで判別する。",
    sourceIds: ["material-3-chips", "wcag-name-role-value"],
  },
  {
    id: "numeric-badge-cap-99",
    themeId: "50",
    title: "数値バッジは99+上限・0は非表示・赤は要対応のみ",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["formatNumericBadge 単体テスト"],
      "web-mobile": ["formatNumericBadge"],
      ios: ["DSBadge 内部フォーマット"],
      android: ["Badge フォーマッタ"],
    },
    rationale: "999+ 乱用は狼少年化。件数が意味を持つ未処理だけ数値、新着はドット。",
    sourceIds: ["material-3-chips", "apple-hig"],
  },
];
