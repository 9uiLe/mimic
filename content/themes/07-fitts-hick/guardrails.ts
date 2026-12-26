import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "fitts-hit-target-minimum",
    themeId: "07",
    title: "タップ・クリック対象のヒット領域は Fitts の実務下限を満たす",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    threshold: {
      "web-desktop": "主要操作 44×44 CSS px 相当を推奨",
      "web-mobile": "44×44 CSS px 推奨",
      ios: "44×44 pt",
      android: "48×48 dp",
    },
    tools: {
      "web-desktop": ["Playwright bounding box", "axe-core target-size"],
      "web-mobile": ["Playwright bounding box"],
      ios: ["XCUITest", "Accessibility Inspector"],
      android: ["Compose UI Test", "Accessibility Scanner"],
    },
    rationale: "距離と幅はフィッツの式どおり寸法で近似できる。領域拡張は多く自動化可能。",
    sourceIds: ["wcag-target-size-minimum", "apple-hig-buttons"],
  },
  {
    id: "fitts-adjacent-target-spacing",
    themeId: "07",
    title: "隣接するタップ領域の間隔は誤タップを防ぐ十分な gap を確保する",
    platforms: ["web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-mobile": "隣接ボタン間 8px 以上を目安",
      ios: "8pt 以上の separation",
      android: "8dp 以上の separation",
    },
    tools: {
      "web-mobile": ["フレーム間距離計測", "Playwright"],
      ios: ["XCUITest frame"],
      android: ["Compose layout inspector"],
    },
    rationale: "中心間距離と領域の重なりは座標から警告できる。密度とのトレードオフは人が判断する。",
    sourceIds: ["hoober-hold-mobile", "material-3-layout"],
  },
  {
    id: "hick-primary-action-placement",
    themeId: "07",
    title: "モバイルの主要確定操作は親指ゾーン（画面下部）に置く",
    platforms: ["web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-mobile": ["Playwright 主要 button の Y 座標", "design:gate スナップショット"],
      ios: ["XCUITest 座標"],
      android: ["Compose UI Test"],
    },
    rationale:
      "位置は測れるが「主要」かは画面目的による。ヒックの選択肢削減とセットでレビューする。",
    sourceIds: ["nng-heuristics", "material-3-fab"],
  },
];
