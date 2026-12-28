import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "15",
  slug: "15-design-tokens",
  status: "complete",
  category: "systems-quality",
  title: { ja: "デザイントークン", en: "Primitive / Semantic Tokens" },
  summary:
    "色・余白・角丸などのデザイン決定を「生の値（Primitive）」と「役割（Semantic）」の2層に分離し、ダークモードやリブランドに壊れない基盤を作る方法を学びます。",
  tldr: {
    lead: "UI コンポーネントは「色名（blue-500）」ではなく「役割（fill.primary）」を参照する",
    body: "デザイントークンを Primitive と Semantic に分けることで、ダークモード・高コントラスト・ブランド刷新がトークンマッピングの差し替えだけで全画面へ安全に伝播します。",
  },
  sharedPrinciples: [
    "最初は Primitive＋Semantic の2層に留め、過剰な Component トークンを作らない。",
    "surface / text / border / fill の4軸で命名を統一する。",
    "同じ色値でも役割が違えば別トークンにする。",
    "UI 層から Primitive への直接参照をコンパイル時に遮断する。",
  ],
  termIds: [
    "design-tokens",
    "primitive-tokens",
    "semantic-tokens",
    "token-aliasing",
    "theme-switching",
    "dtcg-format",
    "component-tokens",
  ],
  demos: [
    {
      id: "token-layers",
      title: "具体例：Primitive 直書き vs Semantic 参照",
      caption:
        "トークン層とブランド切替トグルを動かし、リブランドがコンポーネント修正なしで伝播する差を確認できます。",
      file: "demos/TokenLayersDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "各画面に #007AFF や blue-500 を直書きすると、リンク・主要ボタン・バッジの青が区別できず、ダークモードやリブランド時に全画面を目視修正する破目になります。",
    cognitiveOrStructural:
      "UI は「警告テキストである」という抽象に依存し、ライトモードで何番の赤かはトークン層に閉じ込める。依存関係逆転と同じ分離です。",
    whyItSolves:
      "役割で名前が付いているため、テーマ切替は Semantic マッピングの1か所を直すだけで全画面に一貫反映されます。デザイナーとエンジニアの会話も色コードからトークン名に移れます。",
    practicalPrinciples:
      "View は Semantic だけを見る。Primitive は private に隔離する。DTCG JSON を SSOT にし Style Dictionary で各平台へ生成する。",
  },
  engineering: {
    conclusion:
      "直書きや Primitive 漏洩は機械検知できるが、どの Semantic 名を当てるかと視覚バランスの最終確認は人の判断が必要。",
    detectability: "possible",
    autofix: "partial",
    checks: [
      {
        target: "カラーコード・数値の直書き",
        detect: "possible",
        autofix: "impossible",
        tools: ["ESLint カスタムルール", "SwiftLint", "Stylelint"],
        notes: "マジックナンバーと hex を禁止できる。",
      },
      {
        target: "UI 層からの Primitive 直接参照",
        detect: "possible",
        autofix: "impossible",
        tools: ["TypeScript path 制限", "Swift access control"],
        notes: "private モジュールでコンパイルエラー化できる。",
      },
      {
        target: "Figma とコード間のトークン値ズレ",
        detect: "possible",
        autofix: "possible",
        tools: ["Style Dictionary", "DTCG JSON diff", "CI"],
        notes: "生成パイプラインで同期できる。",
      },
      {
        target: "どの Semantic トークンを選ぶべきか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["デザインレビュー"],
        notes: "同じグレーでも役割は文脈依存。",
      },
    ],
    rootCauses: [
      "複数の Semantic が同じ色値を持つため、色から逆引きの自動置換はできない。",
      "トークン粒度は保守コストと表現力のトレードオフであり自動化できない。",
      "テーマ切替後に特定画面だけ境界が溶けるケースはコントラスト検証が必要。",
    ],
    realisticApproach:
      "直書きと Primitive 漏洩は Lint でビルド失敗にし、Semantic の命名とマッピングはデザインシステムレビューで決める。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
    },
    ios: {
      status: "applies",
      role: "core",
    },
    android: {
      status: "applies",
      role: "core",
    },
  },
  checklist: [
    "View のコード内に生のカラーコードや Primitive トークン名が直接書かれていないか。",
    "surface / text / border / fill をまたいだトークンの使い回しをしていないか。",
    "ライトとダークを切り替えたとき、トークン差し替えだけで視認性と階層が保たれているか。",
  ],
  relatedThemeIds: ["01", "16", "17", "37"],
  sourceIds: ["dtcg-spec", "material-3", "apple-hig", "wcag-contrast-minimum"],
} satisfies CompleteTheme;
