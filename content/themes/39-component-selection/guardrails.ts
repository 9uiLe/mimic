import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "toggle-without-save-mismatch",
    themeId: "39",
    title: "即時反映のスイッチと同画面の保存ボタンを同居させない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["コンポーネント構造の静的検査", "画面レビュー"],
      "web-mobile": ["コンポーネント構造の静的検査", "Playwright の操作フロー確認"],
      ios: ["SwiftUI 画面のコードレビュー", "UI テストで保存なし反映を確認"],
      android: ["Compose 画面のコードレビュー", "Espresso で即時反映を確認"],
    },
    rationale:
      "スイッチは触った瞬間に変わる約束を持つ。保存ボタンがあると反映タイミングが食い違い、保存し忘れが起きる。",
    sourceIds: ["apple-hig-buttons", "material-3", "nng-heuristics"],
  },
  {
    id: "few-options-not-hidden",
    themeId: "39",
    title: "2〜4個の排他選択をドロップダウンやモーダルだけに隠さない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "partial",
    tools: {
      "web-desktop": ["選択肢数とコンポーネント種別の lint", "アクセシビリティツリー"],
      "web-mobile": ["同左", "タップ数のヒューリスティック検査"],
      ios: ["Picker スタイルのコードレビュー"],
      android: ["Exposed dropdown とセグメントの使い分けレビュー"],
    },
    rationale:
      "少数の選択肢を隠すと比較のための開閉操作が毎回必要になり、見落としやすくなる。",
    sourceIds: ["apple-hig-buttons", "material-3-dialogs"],
  },
];