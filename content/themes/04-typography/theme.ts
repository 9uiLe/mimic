import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "04",
  slug: "04-typography",
  status: "complete",
  phase: 1,
  title: { ja: "タイポグラフィ", en: "Typography" },
  summary:
    "文字の大きさ・行間・字間・数字の揃え方で、日本語の画面の読みやすさがどう変わるか。レシピ記事と価格リストを触りながら、用語と自動化の限界まで整理します。",
  tldr: {
    lead: "日本語の本文は、行間を広めに取ると読みやすくなる",
    body: "タイポグラフィは、文字サイズ・行間・字間・ウェイトを調整して、文章を読みやすく、情報の役割を区別しやすくする技術です。日本語は漢字の画数が多いため、欧文より行間と字間の影響を強く受けます。",
  },
  sharedPrinciples: [
    "日本語本文は 15〜17px 前後、行間 1.6〜1.8 を出発点にする。",
    "見出しは行間を本文より詰める。",
    "文字サイズの段階は6つ前後に絞る。",
    "数字を縦に比べる場所では等幅数字を使う。",
  ],
  termIds: [
    "typography",
    "line-height",
    "letter-spacing",
    "readability",
    "tabular-figures",
    "measure",
    "dynamic-type",
  ],
  demos: [
    {
      id: "recipe-article",
      title: "具体例① レシピ記事（行間・文字サイズ・字間）",
      caption: "3つの切り替えで本文の読みやすさがどう変わるか比べられます。",
      file: "demos/RecipeArticleDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "price-list",
      title: "具体例② 価格リスト（等幅数字）",
      caption: "tabular-nums のオン・オフで桁の揃いを確認できます。",
      file: "demos/PriceListDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "欧文向けの狭い行間、小さすぎる本文、ばらばらの文字サイズが重なると、手順や注意書きを読み飛ばす負荷が増えます。",
    cognitiveOrStructural:
      "視線は数文字ずつ止まって行末から次行の先頭へ跳びます。行間が狭いと戻り先を誤りやすく、日本語は字形が密なので行の境界が見えにくいと負担が増えます。",
    whyItSolves:
      "適切な行間は行の通り道を作り、文字スタイルの段階で見出し・本文・注釈の役割を区別できます。",
    practicalPrinciples:
      "文字スタイルを使い、行間と数字の揃え方をコンポーネント側で決め、呼び出し側が直接指定しない構造にします。",
  },
  engineering: {
    conclusion:
      "小さすぎる文字や狭すぎる行間は検知できるが、「読みやすいか」の最終判断は自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "定義外の文字サイズ",
        detect: "possible",
        autofix: "possible",
        tools: ["typography-check", "Stylelint"],
        notes: "トークンへ寄せ可能。",
      },
      {
        target: "本文の行間が下限未満",
        detect: "possible",
        autofix: "partial",
        tools: ["computed style 検査"],
        notes: "はみ出しリスクあり。",
      },
      {
        target: "Dynamic Type での文字切れ",
        detect: "possible",
        autofix: "partial",
        tools: ["スナップショットテスト"],
        notes: "レイアウト変更が必要。",
      },
      {
        target: "数字の桁が揃っていない",
        detect: "partial",
        autofix: "possible",
        tools: ["tabular-nums 検査"],
        notes: "価格列など役割判定が必要。",
      },
      {
        target: "文章の種類に合う行間か",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ライティングレビュー"],
        notes: "内容と文脈が必要。",
      },
    ],
    rootCauses: [
      "読みやすさは行長・コントラスト・余白・目的の組み合わせで決まる。",
      "要素の役割がコードに無いと正しい基準を選べない。",
      "行間の機械的拡大が別の崩れを生むことがある。",
    ],
    realisticApproach:
      "Text の役割を型で渡し、lineHeight と fontVariantNumeric をコンポーネント内で固定する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["typography-check", "axe-core"],
      impossibleReason: "最適な measure はレイアウト幅と内容量で変わる。",
      guardrails: [
        "本文は --type-body-* トークンのみ。",
        "価格テーブルは font-variant-numeric: tabular-nums。",
      ],
      codeExample: {
        language: "css",
        title: "本文と等幅数字",
        source: `.prose { font-size: var(--type-body-1-size); line-height: var(--type-body-1-leading); }
.price { font-variant-numeric: tabular-nums; text-align: end; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Lighthouse", "typography-check"],
      impossibleReason: "折り返し後の行長が変わり、同じ行間でも読み味が変わる。",
      guardrails: [
        "16px 未満の本文を長文に使わない。",
        "見出しは 1.3 行程度、本文は 1.6 以上。",
      ],
      codeExample: {
        language: "css",
        title: "モバイル本文の下限",
        source: `article { font-size: var(--type-body-1-size); line-height: 1.7; max-width: 40rem; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Dynamic Type スナップショット", "SwiftLint"],
      impossibleReason: "日本語と欧文混在で最適 tracking が変わる。",
      guardrails: [
        ".font(.body) と .lineSpacing(6) を記事コンポーネントに固定する。",
        "monospacedDigit() を価格行に付ける。",
      ],
      codeExample: {
        language: "swift",
        title: "レシピ本文と等幅数字",
        source: `Text(body).font(.body).lineSpacing(6)
Text(price, format: .currency(code: "JPY")).monospacedDigit()`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Android Lint"],
      impossibleReason: "フォントスケールと画面幅の組み合わせで最適行間が変わる。",
      guardrails: [
        "MaterialTheme.typography.bodyLarge を本文に使う。",
        "FontFeature.tabularFigures を価格 TextStyle に設定する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の tabular figures",
        source: `Text(price, style = MaterialTheme.typography.bodyLarge.copy(
  fontFeatureSettings = "tnum"
))`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "本文カラムの measure を制限し、見出しは type scale の一段上を使う。",
        "表組みの数字列は tabular-nums と右揃えをセットにする。",
      ],
      constraints: [
        "長い英数字 URL は別スタイルで折り返す。",
        "見出しレベルと視覚サイズを一致させる。",
      ],
      interactions: [
        "ユーザー指定のフォントサイズ拡大（ブラウザ設定）でも切れない min-height。",
      ],
      detectionNotes: "typography-check と WCAG resize-text を確認する。",
      sourceIds: ["wcag-resize-text", "apple-hig-typography", "material-3"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "ファーストビューの見出しと本文のサイズ差をはっきりさせる。",
        "本文 16px 前後を基準に line-height 1.7 前後。",
      ],
      constraints: [
        "横画面で measure が長くなりすぎないよう max-width を維持。",
      ],
      interactions: [
        "タップ可能なリンクは下線か色で本文と区別する。",
      ],
      detectionNotes: "390px と 175% ズームでのスナップショット。",
      sourceIds: ["wcag-reflow", "wcag-resize-text", "nng-visual-hierarchy"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "Large Title / Headline / Body / Caption に Dynamic Type を乗せる。",
        "日本語本文は lineSpacing を足す。",
      ],
      constraints: [
        "固定 height のカードに長文を入れない。",
      ],
      interactions: [
        "VoiceOver が見出し→本文の順で読むよう accessibilityHeading を付与。",
      ],
      detectionNotes: "最大 Dynamic Type での UI テスト。",
      sourceIds: ["apple-hig-typography", "apple-hig-accessibility"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material type scale の title / body / label を役割に対応させる。",
        "価格・数量列に tabular figures。",
      ],
      constraints: [
        "フォントスケール 200% でも ellipsis だけで済ませない。",
      ],
      interactions: [
        "TalkBack で表の行が品名→数量→価格の順で読まれること。",
      ],
      detectionNotes: "Compose の TextStyle と FontScale プリセットテスト。",
      sourceIds: ["material-3", "android-compose-a11y", "wcag-resize-text"],
    },
  },
  checklist: [
    "日本語の本文の行間は、文字サイズの 1.6 倍以上あるか。見出しの行間が本文と同じ広さになっていないか。",
    "文字サイズは、決められた文字スタイルの段階から選ばれているか。本文が小さすぎないか。",
    "価格・数量・時間など縦に比べる数字に等幅数字が使われ、文字拡大時にも文字が切れていないか。",
  ],
  relatedThemeIds: ["01", "03", "05", "17"],
  sourceIds: ["wcag-resize-text", "apple-hig-typography", "material-3", "nng-visual-hierarchy"],
} satisfies CompleteTheme;