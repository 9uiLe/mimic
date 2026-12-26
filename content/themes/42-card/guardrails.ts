import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "card-no-nested-interactive",
    themeId: "42",
    title: "カード内に入れ子の押せる要素を置かない（原則ひとつのタップ対象）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["axe nested-interactive", "Playwright DOM 走査"],
      "web-mobile": ["axe nested-interactive", "Playwright 390px"],
      ios: ["Accessibility Audit", "SwiftUI プレビュー"],
      android: ["Accessibility Scanner", "Compose semantics"],
    },
    rationale:
      "カード全体を開く操作と、保存などの副次操作が重なると誤操作が増える。残す操作は仕様判断が必要。",
    sourceIds: ["wcag-name-role-value", "apple-hig-accessibility", "material-3-cards"],
  },
  {
    id: "card-concentric-inner-radius",
    themeId: "42",
    title: "内側の角丸は R_inner = max(0, R_outer − padding) に合わせる",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "partial",
    tools: {
      "web-desktop": ["computed border-radius", "デザイントークン検査"],
      "web-mobile": ["computed border-radius"],
      ios: ["Preview スナップショット"],
      android: ["Compose レイアウト検査"],
    },
    rationale: "角の曲線間隔が一定になると、入れ子の面が整って見える。",
    sourceIds: ["material-3-cards", "apple-hig-layout"],
  },
];
