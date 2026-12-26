import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "variant-boolean-cap",
    themeId: "16",
    title: "見た目を変える Boolean props は role / size など意味論バリアントに集約する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["TypeScript union props", "ESLint カスタム（Bool 上限）"],
      "web-mobile": ["TypeScript union props", "Storybook 全バリアント網羅"],
      ios: ["enum Role/Size", "SwiftLint"],
      android: ["enum + Compose パラメータ", "detekt"],
    },
    rationale: "不正な組み合わせは型で排除できる。共通化と分離の境界はプロダクト判断。",
    sourceIds: ["nng-heuristics", "material-3"],
  },
];
