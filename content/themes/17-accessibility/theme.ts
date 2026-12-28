import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "17",
  slug: "17-accessibility",
  status: "complete",
  category: "systems-quality",
  title: { ja: "アクセシビリティ", en: "Accessibility" },
  summary:
    "視覚・運動・認知の多様性に関わらず誰もが操作できるプロダクトを作るための WCAG 基準、文字拡大、スクリーンリーダー設計の実践を学びます。",
  tldr: {
    lead: "アクセシビリティは特別な人向けの追加機能ではなく、設計品質の土台",
    body: "コントラスト比、タップ領域、文字拡大への追従、意味のある読み上げを満たす設計は、屋外の日差しや片手操作、老眼など日常的な制約も同時に解決します。",
  },
  sharedPrinciples: [
    "色だけで状態を伝えない。文字やアイコンを併用する。",
    "文字拡大時に固定高さと1行切り捨てで情報を欠損させない。",
    "アイコンのみの操作に意味のある名前を付ける。",
    "カード内の関連テキストは、読み上げ単位としてまとめる。",
  ],
  termIds: [
    "wcag-22",
    "dynamic-type",
    "voiceover",
    "talkback",
    "contrast-ratio",
    "semantic-grouping",
    "curb-cut",
    "target-size",
    "font-scale",
  ],
  demos: [
    {
      id: "dynamic-type",
      title: "具体例：文字拡大と読み上げの Before / After",
      caption: "文字サイズを切り替え、固定高さの破綻と、最小高さ＋折り返しの差を確認できます。",
      file: "demos/DynamicTypeDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "健康な20代が明るい室内で標準文字サイズで見る前提の設計は、多くの人を締め出します。薄いグレー文字、固定高さの行、ラベルのないアイコンボタンは、視覚特性や環境要因ですぐ使えなくなります。",
    cognitiveOrStructural:
      "色だけに頼らず色＋アイコン＋テキストで伝えると色覚多様性に対応できます。正しい役割と読み上げ順があれば、視覚なしでも階層を頭の中に再構成できます。",
    whyItSolves:
      "OS と Web の標準機能に乗るだけで、拡大表示でもスクリーンリーダーでも破綻しにくい UI になります。カーブカット効果により、全員の日常的な制約も同時に楽になります。",
    practicalPrinciples:
      "最大文字サイズでの崩れを必ず見る。色だけで状態を伝えない。実機でスクリーンリーダーをオンにし、主要タスクを通す。",
  },
  engineering: {
    conclusion:
      "自動チェックで検知できるのは一部。コントラスト、タップ領域、ラベル欠落は CI で拾えるが、読み上げの自然さやフォーカス順、拡大時に意味が残るかは人間と実機検証が必要。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "テキストと背景のコントラスト比",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe-core", "Accessibility Audit", "Accessibility Scanner"],
        notes: "輝度計算で検証できる。",
      },
      {
        target: "タップ領域の不足",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core target-size", "hitRegion", "Compose UI Test"],
        notes: "寸法は測れる。",
      },
      {
        target: "画像・アイコンのラベル未設定",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe-core", "Lint", "Audit"],
        notes: "空ラベルは検知できる。",
      },
      {
        target: "読み上げの自然さ・フォーカス順",
        detect: "impossible",
        autofix: "impossible",
        tools: ["実機の VoiceOver / TalkBack / スクリーンリーダー"],
        notes: "意味のまとまりは聴いて判断する。",
      },
    ],
    rootCauses: [
      "ラベルがあることと意味が通じることは別。無意味な文字列でも機械は合格にしうる。",
      "自動コントラスト補正は、ブランドトーンや視覚的階層を崩すことがある。",
      "文字拡大時に縦積みするか省略するかは、その画面で最優先すべき情報次第。",
    ],
    realisticApproach:
      "下限ルールは CI で守り、意味と順序は実機の読み上げと最大文字サイズで確認する。固定 height ではなく min-height を使う。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
    },
    "web-mobile": {
      status: "applies",
      role: "core",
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
    "文字サイズを特大にしたとき、固定高さや1行切り捨てで重要な情報が欠損していないか。",
    "エラー・選択中・リンクなどの状態変化が色だけに依存していないか。",
    "アイコンのみのボタンに意味のある名前があり、カード内の要素が適切にまとまっているか。",
  ],
  relatedThemeIds: ["01", "05", "09", "37"],
  sourceIds: [
    "wcag-22",
    "apple-hig-accessibility",
    "android-a11y-apps",
    "material-3-accessibility",
  ],
} satisfies CompleteTheme;
