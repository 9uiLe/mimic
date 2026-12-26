import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "03",
  slug: "03-spacing-layout-grid",
  status: "complete",
  phase: 1,
  title: { ja: "余白とグリッド", en: "Spacing & Layout Grid" },
  summary:
    "余白を「空き」ではなく、関係とリズムを伝える設計要素として扱う方法。4pt/8ptスケール、内側と外側の余白、グリッドの役割を、レシピカードを触りながら確かめます。",
  tldr: {
    lead: "余白は、要素同士の関係を距離で表す",
    body: "余白は決められた段階（4pt / 8pt の倍数）から選び、関係の近い要素の内側は狭く、グループの外側は広くします。グリッドはその位置を画面全体で揃えるための共通の物差しです。",
  },
  sharedPrinciples: [
    "余白は 4 / 8 / 16 / 24 / 32 の段階から選ぶ。",
    "グループ内の余白より、グループ間の余白を大きくする。",
    "カードの内側余白は、中の文字同士の間隔以上にする。",
    "モバイルの左右マージンを固定し、画面端まで要素を寄せない。",
  ],
  termIds: [
    "spacing-scale",
    "eight-point-grid",
    "layout-grid",
    "white-space",
    "law-of-common-region",
    "padding-margin",
    "proximity",
  ],
  demos: [
    {
      id: "recipe-card",
      title: "具体例① レシピカード（余白スケールと内側・外側）",
      caption: "8ptスケールとグリッド表示を切り替え、内外の関係がどう読めるか比べられます。",
      file: "demos/RecipeCardDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "spacing-scale",
      title: "具体例② 8ptスペーシングスケール",
      caption: "段階を5つに絞った After と、値が乱立する Before を並べて比較します。",
      file: "demos/SpacingScaleDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "13px、15px、18px のような値が画面ごとに増え、関係の近い要素が離れ、遠い要素が近づきます。実装者は意図を数値から読み取れず、微調整の往復が増えます。",
    cognitiveOrStructural:
      "近接の法則により近いものほど関係が強いと知覚され、共通領域の法則によりカードの内側は1つのまとまりとして読まれます。内側の余白が外側より広いと判断が逆転します。",
    whyItSolves:
      "内側を狭く外側を広くするだけで枠線を増やさず構造が伝わり、段階に限定すれば画面をまたいだリズムが揃います。",
    practicalPrinciples:
      "数値リテラルではなく名前付き段階だけを使い、コンポーネント側で内側と外側を決めます。",
  },
  engineering: {
    conclusion:
      "スケール外の値や左右マージンの不揃いは検知・修正しやすいが、余白が関係を正しく表しているかは自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "余白が4/8の倍数でない",
        detect: "possible",
        autofix: "possible",
        tools: ["spacing-check", "Stylelint"],
        notes: "トークンへスナップ可能。",
      },
      {
        target: "画面左右マージンの不揃い",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright レイアウト"],
        notes: "意図的な非対称は例外。",
      },
      {
        target: "同じリスト内の間隔のばらつき",
        detect: "possible",
        autofix: "possible",
        tools: ["UIテスト"],
        notes: "兄弟要素の gap を比較。",
      },
      {
        target: "内側の余白が外側より広い",
        detect: "partial",
        autofix: "impossible",
        tools: ["グループ注釈付きスナップショット"],
        notes: "グループ構造の理解が必要。",
      },
      {
        target: "余白が情報の関係を表しているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["情報設計レビュー"],
        notes: "同じ16pxでも役割で適否が変わる。",
      },
    ],
    rootCauses: [
      "余白の正しさは数値ではなく関係で決まる。",
      "ビュー階層は見た目のグループと一致しないことがある。",
      "スケールへの丸めが光学的な例外まで壊すことがある。",
    ],
    realisticApproach:
      "余白を数値リテラルで書かせず、名前付き段階だけを使わせる。内側と外側をコンポーネント側で固定する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["spacing-check", "CSS Grid DevTools"],
      impossibleReason: "カラム幅とコンテンツ量で、どの余白が group かは文脈依存。",
      guardrails: [
        "gap / padding は --space-* トークンのみ。",
        "layout grid の margin と gutter をページテンプレートで固定する。",
      ],
      codeExample: {
        language: "css",
        title: "グリッドとスペーシングトークン",
        source: `.page { display: grid; gap: var(--space-32); padding-inline: var(--space-16); }
.card-grid { display: grid; gap: var(--space-24); grid-template-columns: repeat(12, 1fr); }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px", "spacing-check"],
      impossibleReason: "折り返し後の兄弟間隔が、デザイン意図とズレることがある。",
      guardrails: [
        "左右マージン 16px を一覧と詳細で揃える。",
        "カード inner padding は row gap 以上にする。",
      ],
      codeExample: {
        language: "css",
        title: "モバイルの一貫したマージン",
        source: `.stack { display: flex; flex-direction: column; gap: var(--space-16); padding-inline: var(--space-16); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftLint", "Preview 計測"],
      impossibleReason: "List と ScrollView の spacing が SwiftUI の暗黙値と競合することがある。",
      guardrails: [
        "Spacing enum で 4/8/16/24/32 のみ公開する。",
        "safeAreaPadding とカード inset を混同しない。",
      ],
      codeExample: {
        language: "swift",
        title: "名前付き Spacing",
        source: `enum Space { static let xs = 4.0, sm = 8.0, md = 16.0, lg = 24.0, xl = 32.0 }
VStack(spacing: Space.md) { RecipeCard(); RecipeCard() }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Layout Inspector"],
      impossibleReason: "WindowInsets と padding の合成が、見た目の group を変える。",
      guardrails: [
        "PaddingValues をデザインシステムで一元管理する。",
        "LazyVerticalGrid の horizontalArrangement を固定する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose spacedBy",
        source: `Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(24.dp)) {
  RecipeCard(); RecipeCard()
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "12カラムグリッドでカードと本文のマージンを揃える。",
        "セクション間は cluster / section の outer gap を使う。",
      ],
      constraints: [
        "広い画面で outer gap を大きくしすぎると、近接の塊が離れすぎる。",
        "テーブル行の padding はリストと同じ段階にする。",
      ],
      interactions: [
        "リサイズ時も gutter がトークンどおりか確認する。",
      ],
      detectionNotes: "spacing-check と CSS Grid の computed gap を検査する。",
      sourceIds: ["material-3-layout", "mdn-container-queries"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "左右 16px マージンとリスト item gap を画面間で統一する。",
        "ファーストビューの section gap は 24px 以上を確保する。",
      ],
      constraints: [
        "100vw いっぱいのカードは避け、inset で指の届く範囲を確保する。",
        "アドレスバーの出入りで sticky の padding-bottom を safe-area と併用する。",
      ],
      interactions: [
        "縦スクロールのリズムが一定か、スケール段階だけで説明できるか。",
      ],
      detectionNotes: "390px Playwright で padding/margin の computed 値を列挙する。",
      sourceIds: ["wcag-reflow", "hoober-hold-mobile", "material-3-layout"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "List の .listRowInsets と Section header spacing をトークン化する。",
        "カード内 padding はテキスト行間以上に取る。",
      ],
      constraints: [
        "Dynamic Type 拡大時に固定 padding だけでは窮屈になる場合、min spacing を再検討する。",
      ],
      interactions: [
        "Grouped List の角丸と外側 margin が画面間で同じか。",
      ],
      detectionNotes: "Preview のフレーム計測と SwiftUI spacing 定数の Lint。",
      sourceIds: ["apple-hig-layout", "apple-hig-typography"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "LazyGrid の contentPadding と Arrangement.spacedBy をペアで固定する。",
        "WindowInsets を padding に二重適用しない。",
      ],
      constraints: [
        "フォントスケール拡大で item の inner padding を自動増やす検討が必要。",
      ],
      interactions: [
        "同種カードの高さが違っても outer gap は揃える。",
      ],
      detectionNotes: "Compose の Modifier チェーンから dp リテラルを検出する。",
      sourceIds: ["material-3-layout", "android-compose-a11y"],
    },
  },
  checklist: [
    "余白の値は、決められたスペーシングスケールの段階から選ばれているか。",
    "カードやグループの内側の余白より、外側の間隔のほうが広くなっているか。",
    "画面の左右マージンと、同じ種類のリスト項目の間隔が、画面をまたいで揃っているか。",
  ],
  relatedThemeIds: ["02", "04", "37", "01"],
  sourceIds: ["material-3-layout", "apple-hig-layout", "nng-visual-hierarchy", "wcag-reflow"],
} satisfies CompleteTheme;