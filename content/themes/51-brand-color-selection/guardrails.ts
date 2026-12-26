import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "brand-candidate-contrast-aa",
    themeId: "51",
    title: "ブランド候補は白ラベルとのコントラスト比 4.5:1 以上を満たす",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["axe-core color-contrast", "OKLCH 相対輝度の単体テスト"],
      "web-mobile": ["axe-core color-contrast", "Playwright"],
      ios: ["Xcode Accessibility Audit", "単体テスト contrastRatio"],
      android: ["Accessibility Scanner", "JUnit で contrastRatio"],
    },
    rationale: "輝度比は計算できる。どの段階へ寄せるかはブランド印象の判断が必要。",
    sourceIds: ["wcag-contrast-minimum", "w3c-wcag-contrast-enhanced"],
  },
  {
    id: "brand-semantic-hue-gap",
    themeId: "51",
    title: "ブランド候補とエラー・警告・成功の色相差は 25° 以上",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["CI 内 OKLCH 色相差テスト"],
      "web-mobile": ["CI 内 OKLCH 色相差テスト"],
      ios: ["XCTest で hueDistance"],
      android: ["JUnit で hueDistance"],
    },
    rationale: "色相差は式で判定できる。戦略上わざと近い赤を選ぶ場合は人が例外を記録する。",
    sourceIds: ["wcag-use-of-color", "mdn-oklch"],
  },
  {
    id: "brand-oklch-lc-safe-band",
    themeId: "51",
    title: "確定ブランド色の OKLCH は L 0.48〜0.62、C 0.12〜0.19 に収める",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["トークン定義の OKLCH 検証", "schema/tokens 相当の Lint"],
      "web-mobile": ["トークン定義の OKLCH 検証"],
      ios: ["アセットカタログ値の CI 検証"],
      android: ["MaterialTheme シード色の CI 検証"],
    },
    rationale: "L と C の範囲は機械的に落とせる。カテゴリにより許容域を広げる判断は人が行う。",
    sourceIds: ["mdn-oklch", "material-3-color"],
  },
];
