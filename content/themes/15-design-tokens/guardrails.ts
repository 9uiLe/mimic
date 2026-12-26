import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "semantic-token-not-raw-palette",
    themeId: "15",
    title: "コンポーネントは Semantic トークンを参照し、Primitive 色名の直書きをしない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Stylelint token プラグイン", "CSS 変数参照解析"],
      "web-mobile": ["Stylelint", "デザインシステム CLI"],
      ios: ["SwiftGen / Asset catalog Semantic 名", "SwiftLint"],
      android: ["Compose MaterialTheme 経由のみ", "detekt"],
    },
    rationale:
      "直書き hex や palette 名は Lint で拒否できる。マッピングの意図はデザインシステム設計が必要。",
    sourceIds: ["dtcg-spec", "nng-heuristics"],
  },
];
