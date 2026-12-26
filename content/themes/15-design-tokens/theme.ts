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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Style Dictionary", "Stylelint", "Playwright"],
      impossibleReason: "補足テキストと無効状態のどちらのトークンかは画面上の役割判断が必要。",
      guardrails: [
        "CSS 変数は Semantic 名だけを公開し、Primitive はビルド時に解決する。",
        "prefers-color-scheme で Semantic マッピングを切り替える。",
      ],
      codeExample: {
        language: "css",
        title: "Semantic CSS 変数のテーマ切替",
        source: `:root {
  --fill-primary: var(--primitive-blue-500);
  --text-danger: var(--primitive-red-600);
}
[data-theme="brand"] {
  --fill-primary: var(--primitive-violet-500);
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Stylelint", "axe-core color-contrast"],
      impossibleReason: "屋外の glare 下で subtle 背景が足りるかは実環境の判断。",
      guardrails: [
        "モバイル Web でも同じ Semantic 名を使い、媒体別に値だけ差し替える。",
        "コントラストは WCAG AA を Semantic マッピングで担保する。",
      ],
      codeExample: {
        language: "css",
        title: "コントラストを Semantic で固定",
        source: `.button-primary {
  background: var(--fill-primary);
  color: var(--text-on-primary);
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "possible",
      autofix: "impossible",
      tools: ["SwiftLint", "Xcode Asset Catalog", "Swift access control"],
      impossibleReason: "Dynamic Type と色の組み合わせの視覚バランスは目視が必要。",
      guardrails: [
        "Color Asset は Semantic 名で登録し、Primitive は内部参照に留める。",
        "View は DesignTokens.Text.danger のように役割のみを参照する。",
      ],
      codeExample: {
        language: "swift",
        title: "Primitive を private に閉じる",
        source: `private enum Primitive {
  static let blue500 = Color("PrimitiveBlue500")
}
enum Text {
  static let danger = Primitive.red500
}`,
      },
    },
    android: {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Material Theme Builder", "Lint", "Gradle token sync"],
      impossibleReason: "Material の role と製品固有 Semantic の対応は設計判断。",
      guardrails: [
        "MaterialTheme.colorScheme は Semantic マッピングの出力先として使う。",
        "Compose は MaterialTheme のトークンを直接参照し hex を直書きしない。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Semantic を MaterialTheme に載せる",
        source: `MaterialTheme(
  colorScheme = appSemanticLight,
  typography = AppTypography,
) {
  Button(colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary))
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "Design Tokens JSON（DTCG）を単一の真実とし、CSS 変数を生成する。",
        "コンポーネントは var(--fill-primary) のみ参照する。",
      ],
      constraints: [
        "コンポーネント内の #hex 直書きを禁止する。",
        "surface 用トークンを text に流用しない。",
      ],
      interactions: [
        "テーマ切替は data-theme または class で Semantic 層だけ差し替える。",
        "高コントラストモード用の別マッピングを用意できる。",
      ],
      detectionNotes: "Stylelint とカスタム ESLint で直書き色と Primitive 名を拒否する。",
      sourceIds: ["dtcg-spec", "wcag-contrast-minimum"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "モバイルでもデスクトップと同じ Semantic 名を共有する。",
        "ダークモードは OS 設定に追従するマッピングを用意する。",
      ],
      constraints: [
        "媒体別に別名の Primitive を View に露出しない。",
        "タップ状態色も Semantic で定義する。",
      ],
      interactions: [
        "ライト/ダーク切替でコンポーネント再実装が不要。",
        "コントラスト比が AA を満たす。",
      ],
      detectionNotes: "axe-core とトークン生成物の diff でズレを検知する。",
      sourceIds: ["dtcg-spec", "wcag-contrast-minimum", "material-3"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "Asset Catalog と Swift の enum で Semantic 層を表現する。",
        "HIG のシステム色と製品 Semantic を明示的にマッピングする。",
      ],
      constraints: [
        "View から Primitive カラー名を参照しない。",
        "ダークモードは Asset の Any / Dark スロットで解決する。",
      ],
      interactions: [
        "リブランド時はトークン定義のみ更新し画面コードは不変。",
        "Dynamic Type と独立に色トークンを切り替えられる。",
      ],
      detectionNotes: "SwiftLint で Color(red:…) 直書きと Primitive 参照を禁止する。",
      sourceIds: ["apple-hig", "dtcg-spec"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material 3 の ColorScheme を Semantic マッピングの出力に使う。",
        "Compose Theme で一元管理し Composable はローカル色を持たない。",
      ],
      constraints: [
        "Composable 内の Color(0xFF…) 直書きを避ける。",
        "役割をまたいだトークンの使い回しを禁止する。",
      ],
      interactions: [
        "dynamicColor と製品ブランドの Semantic を両立させる。",
        "テーマ切替は Activity 再作成なしで反映できる。",
      ],
      detectionNotes: "Lint とトークン JSON の CI diff で漏洩を検知する。",
      sourceIds: ["material-3", "dtcg-spec", "wcag-contrast-minimum"],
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
