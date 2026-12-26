import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "brand-personality-corner-radius-baseline",
    themeId: "52",
    title:
      "BrandPersonalitySpectrum の baselineTokens で出した角丸半径から、主要ボタン・カードが ±2px を超えて逸脱しない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "基準半径 ±2px",
      "web-mobile": "基準半径 ±2px",
      ios: "基準 cornerRadius ±2pt",
      android: "基準 dp ±2",
    },
    tools: {
      "web-desktop": ["design:gate スナップショット", "Playwright getComputedStyle(borderRadius)"],
      "web-mobile": ["Playwright 390px", "computed border-radius"],
      ios: [
        "Swift BrandPersonalitySpectrum.baselineTokens() と UI 計測の差分",
        "XCUITest レイアウトアサート",
      ],
      android: ["Compose UI Test", "detekt カスタム lint"],
    },
    rationale:
      "4軸が決まれば角丸の出発点は関数で決まる。人格そのものは人が選ぶが、決めた人格からの角丸ばらつきは機械で拾える。",
    sourceIds: ["material-3", "nng-heuristics"],
  },
  {
    id: "brand-personality-accent-chroma-band",
    themeId: "52",
    title: "人格から算出した accent chroma の帯から、アクセント色の彩度が逸脱しない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "baseline accent chroma ±0.04",
      "web-mobile": "baseline accent chroma ±0.04",
      ios: "Asset / OKLCH chroma 帯",
      android: "Material color scheme 帯",
    },
    tools: {
      "web-desktop": ["Stylelint design-tokens", "OKLCH パース lint"],
      "web-mobile": ["axe + トークン検査"],
      ios: ["Swift BrandPersonalitySpectrum.baselineTokens().accentChroma"],
      android: ["Compose theme 検査"],
    },
    rationale:
      "彩度の上下限はスペクトラムから推定できる。テーマ51でブランド色を絞る前に、帯の逸脱だけ CI で止められる。",
    sourceIds: ["material-3", "wcag-contrast-minimum"],
  },
  {
    id: "brand-personality-copy-forbidden",
    themeId: "52",
    title:
      "決めた人格と矛盾するコピー（誠実人格への「しちゃお」、先進人格への過剰な感嘆など）を lint する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["カスタム ESLint / i18n lint", "PR コピー辞書"],
      "web-mobile": ["同左"],
      ios: ["String catalog lint", "SwiftGen キー検査"],
      android: ["strings.xml grep", "detekt カスタムルール"],
    },
    rationale:
      "This-Not-That で禁じた調子は語彙リスト化できる。意味が通じるかは文脈レビューが必要だが、明らかな矛盾は機械で止められる。",
    sourceIds: ["nng-heuristics", "apple-hig-typography"],
  },
  {
    id: "brand-personality-motion-bounds",
    themeId: "52",
    title:
      "人格の motion 速度（spring / duration）が、Quiet↔Lively と Playful から決めた上下限の外に出ない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "人格別 duration 帯（例: 120–320ms）",
      "web-mobile": "同上",
      ios: "springResponse 帯",
      android: "MotionScheme 帯",
    },
    tools: {
      "web-desktop": ["Stylelint transition-duration", "design-tokens motion"],
      "web-mobile": ["Playwright prefers-reduced-motion 併用"],
      ios: ["Swift BrandPersonalitySpectrum.baselineTokens().springResponse"],
      android: ["Compose MotionTheme 検査"],
    },
    rationale:
      "静かで実務的な人格に跳ねるアニメーションは逸脱候補として検知できる。正しい人格かは別途人が判断する。",
    sourceIds: ["material-3", "nng-heuristics"],
  },
];
