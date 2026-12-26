import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "modal-depth-max-one",
    themeId: "47",
    title: "同時に表示するモーダル階層は原則1まで（Modal-on-Modal 禁止）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["単一ルータ状態", "DOM 走査"],
      "web-mobile": ["単一ルータ状態"],
      ios: ["Enum ベース sheet item"],
      android: ["ModalBottomSheet スタック監査"],
    },
    rationale: "重ね表示は空間記憶とフォーカス復帰を壊す。未保存破棄の Confirmation だけ例外。",
    sourceIds: ["wai-aria-dialog-practices", "material-3-dialogs", "apple-hig-alerts"],
  },
  {
    id: "modal-focus-return-trigger",
    themeId: "47",
    title: "閉じたらトリガーへフォーカスを戻し Escape で解除できる",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Playwright focus 追跡", "demo-contract"],
      "web-mobile": ["キーボード接続時の focus テスト"],
    },
    rationale:
      "role=dialog は Escape 解除と起動元への focus return が必須。inert で背後を遮断する。",
    sourceIds: ["wai-aria-dialog-practices", "wcag-focus-visible"],
  },
];
