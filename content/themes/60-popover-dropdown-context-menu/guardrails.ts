import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "floating-menu-flip-clamp-portal",
    themeId: "60",
    title: "浮遊メニューは Portal で描画し Flip & Clamp でビューポート内に必ず収める",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["四隅 E2E boundingBox", "Floating UI"],
      "web-mobile": ["390px 端配置テスト"],
      ios: ["Menu 標準配置（監査のみ）"],
      android: ["DropdownMenu 位置テスト"],
    },
    rationale:
      "固定座標展開は右端・下端で必ず見切れる。親 overflow:hidden も Portal で回避する。",
    sourceIds: ["wai-aria-menu-button", "material-3-menus"],
  },
  {
    id: "destructive-menu-divider-confirm",
    themeId: "60",
    title: "破壊的操作は Divider で分離し赤系トーン化。モバイルでは確認シートを挟む",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Menu destructiveGroup API"],
      "web-mobile": ["bottom sheet 分離行"],
      ios: ["Button role: .destructive + confirmationDialog"],
      android: ["Divider + 危険色トークン"],
    },
    rationale: "「共有」の隣の「削除」誤タップを構造と色で防ぐ。",
    sourceIds: ["apple-hig", "material-3-menus", "wcag-use-of-color"],
  },
];