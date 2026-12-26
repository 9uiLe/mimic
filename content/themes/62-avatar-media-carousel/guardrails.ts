import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "avatar-square-fallback",
    themeId: "62",
    title: "アバターは 1:1 正円・極薄内側枠・画像失敗時はイニシャルへフォールバック",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["E2E onerror", "box aspect-ratio 1"],
      "web-mobile": ["Playwright"],
      ios: ["AsyncImage failure phase"],
      android: ["Coil error placeholder"],
    },
    rationale: "楕円潰れと壊れアイコンは一覧全体の品質を下げる。0.4×直径のイニシャルで統一する。",
    sourceIds: ["wcag-name-role-value", "mdn-aspect-ratio"],
  },
  {
    id: "media-aspect-ratio-reserved",
    themeId: "62",
    title: "画像コンテナは aspect-ratio を先に予約し stretch 歪みを禁止する",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Lighthouse CLS", "design:gate"],
      "web-mobile": ["CLS 計測"],
    },
    rationale: "高さ未予約は誤タップ事故とストレスの原因。cover で自然比を維持する。",
    sourceIds: ["web-vitals-cls", "mdn-aspect-ratio"],
  },
];
