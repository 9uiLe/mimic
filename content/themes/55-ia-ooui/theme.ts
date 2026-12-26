import type { CompleteTheme } from "../../../schema/theme";

const IA_BREADTH_TS = `/** 最上位ナビの幅 b と深さ d から到達可能画面数の目安 N ≈ b^d */
export function reachableScreens(breadth: number, depth: number): number {
  return Math.pow(Math.max(1, breadth), Math.max(1, depth));
}

/** OOUI では主要オブジェクト数を breadth に、Collection→Single で depth≈2 に抑える */
export function oouiDepthBudget(primaryObjectCount: number): {
  breadth: number;
  targetDepth: number;
} {
  return { breadth: Math.min(5, Math.max(2, primaryObjectCount)), targetDepth: 2 };
}`;

export const theme = {
  id: "55",
  slug: "55-ia-ooui",
  status: "complete",
  category: "ia-flow",
  title: {
    ja: "情報アーキテクチャとオブジェクト指向UI",
    en: "IA & OOUI",
  },
  summary: "オブジェクトと操作を先に決め、画面都合の手続きUIを避ける。",
  tldr: {
    lead: "『何をするか（動詞）』より先に『何を扱うか（名詞）』を並べる。Collection → Single が基本形",
    body: "トップに動詞メニューや重複導線が並ぶのはタスク指向で画面を増やした結果です。ドメインの主要オブジェクト 2〜4 個を最上位に置き、一覧と詳細のペアに操作を集約すると、機能追加しても画面数が膨らみにくくなります。",
  },
  sharedPrinciples: [
    "最上位ナビは動詞ではなく、ユーザーが関心を持つ名詞（オブジェクト）で 3〜5 個に絞る。",
    "同じ一覧・同じ詳細への入口を1画面に二重に並べない（正準入口を1本）。",
    "編集・削除・状態変更は Single 画面に集約し、動詞専用画面を増やさない。",
    "ウィザード（決済・初回オンボーディング等）だけタスク指向の例外として切り出す。",
  ],
  termIds: [
    "object-oriented-ui",
    "collection-single-view",
    "task-oriented-menu-ia",
    "modeless-object-actions",
    "canonical-entry-point-ia",
    "ia-breadth-depth",
    "information-architecture",
  ],
  demos: [
    {
      id: "ia-ooui-compare",
      title: "具体例：動詞メニュー vs 名詞ベース（OOUI）",
      caption:
        "Before / After を切り替え、タスク指向メニューの迷子と、本（名詞）の Collection → Single の往復を比較できます。",
      file: "demos/IaOouiCompareDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "機能が増えるたびに「公開中のテーマ」「ステータス変更」「削除」など専用入口がトップに足され、ユーザーはどれを押せばよいかで止まります。",
    cognitiveOrStructural:
      "人は現実世界でまず対象（名詞）を掴んでから操作します。先に動詞を選ばされると手順を記憶する負荷が増え、同じオブジェクトを何度も選び直します。",
    whyItSolves:
      "ドメインモデルの名詞を Collection / Single に写像し、操作をオブジェクト選択のあとに紐づけると、画面数と導線の重複が減り、新機能も既存の Single に足しやすくなります。",
    practicalPrinciples:
      "主要オブジェクトを抽出し、/objects と /objects/:id の形を維持する。最上位は 5 項目以下、深さは Collection→Single を基本に抑える。",
  },
  engineering: {
    conclusion:
      "タブ数・重複 href・ルート深度など構造メトリクスは検知できるが、どの名詞を主オブジェクトにするかは自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "最上位ナビ・タブ数（6個以上）",
        detect: "possible",
        autofix: "impossible",
        tools: ["Enum ケース数", "DOM リンクカウント"],
        notes: "5 以下は OOUI の幅制約としてテスト化できる。",
      },
      {
        target: "同一 href／route の重複導線",
        detect: "possible",
        autofix: "partial",
        tools: ["E2E DOM 検査", "NavGraph Lint"],
        notes: "どちらを残すかは人が決める。",
      },
      {
        target: "Collection→Single ルート形状",
        detect: "partial",
        autofix: "impossible",
        tools: ["Router パターン Lint"],
        notes: "名詞パスとの一致を警告できる。",
      },
      {
        target: "主要オブジェクト（名詞）の選定",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ドメインインタビュー", "カードソート"],
        notes: "業務境界の解釈に依存する。",
      },
      {
        target: "動詞専用画面が妥当な例外か",
        detect: "impossible",
        autofix: "impossible",
        tools: ["PR 設計レビュー"],
        notes: "ウィザードは意図的なタスク指向であるべき。",
      },
    ],
    rootCauses: [
      "要件リストをそのまま動詞メニューに写すと、画面が手続き単位で増殖する。",
      "ドメイン境界が曖昧だと、名詞の粒度（親子関係）をコードから一意に決められない。",
      "例外ウィザードと日常 OOUI の境界は利用文脈とリスクに依存し、Lint だけでは判定できない。",
    ],
    realisticApproach:
      "ナビ項目数・重複リンク・名詞ルート形状を CI で止め、オブジェクト選定と動詞画面の例外は設計レビューとカードソートで確認する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "ルート Lint", "axe-core"],
      impossibleReason: "どの名詞をヘッダーに出すかは製品優先度の判断。",
      guardrails: [
        "pathname 重複リンクを E2E で検出する。",
        "主要パスが /resource と /resource/:id のペアになっているか静的解析する。",
      ],
      codeExample: {
        language: "typescript",
        title: "名詞ルートの例（Next.js App Router）",
        source: `// app/books/page.tsx        → Collection
// app/books/[id]/page.tsx   → Single
// 「change-status」専用 segment は主要フローに置かない`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "axe-core"],
      impossibleReason: "狭い画面で折りたたむ名詞の優先順は文脈依存。",
      guardrails: [
        "トップとフッターで同一一覧 URL を二重に出さない。",
        "動詞ボタングリッドが最上位 UI になっていないかスナップショット比較する。",
      ],
      codeExample: {
        language: "html",
        title: "正準入口を1本にするマークアップ",
        source: `<nav aria-label="主要オブジェクト">
  <a href="/books" aria-current="page">本</a>
  <a href="/authors">著者</a>
</nav>`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "XCUITest", "Xcode Accessibility Audit"],
      impossibleReason: "Tab に載せる名詞の優先度は事業判断。",
      guardrails: [
        "PrimaryObjectTab enum を名詞のみにし、ケース数 ≤ 5 をユニットテストする。",
        "BookDetailView に操作を集約し、動詞専用 View の増殖を PR で止める。",
      ],
      codeExample: {
        language: "swift",
        title: "OOUI のルート設計",
        source: `enum PrimaryObjectTab: Hashable {
    case books
    case authors
    case readingLog
}
// ChangeBookStatusView を作らず BookDetailView にアクションを集約`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["detekt", "Compose UI Test", "Navigation Lint"],
      impossibleReason: "drawer と bottom nav の役割分担は画面サイズ次第。",
      guardrails: [
        "BottomNavigation の項目ラベルを名詞 strings に固定し grep する。",
        "ListDetailPaneScaffold で動詞 only destination を主要グラフに入れない。",
      ],
      codeExample: {
        language: "kotlin",
        title: "名詞ベースの NavGraph",
        source: `composable("books") { BookListScreen() }
composable("books/{bookId}") { BookDetailScreen() }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "マスターディテールで Collection と Single を同時に見せ、動詞ハブをヘッダーに置かない。",
        "RESTful 名詞パスとパンくずで現在地を固定する。",
      ],
      constraints: [
        "同一 pathname へのカードとサイドバーリンクの二重表示を避ける。",
        "詳細閲覧をモーダルに閉じ込めない。",
      ],
      interactions: [
        "一覧行クリックで Single へ、戻るは一覧のみで完結。",
        "破壊的操作も Single 上の確認 dialog に集約。",
      ],
      detectionNotes: "Playwright で重複 href と 1280px マスターディテールを検証。",
      sourceIds: ["ooui-design-book", "nng-ia-basics", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "390px では名詞タブまたは1つの一覧入口に集約する。",
        "日本語名詞ラベルが単語途中で折れないよう短い表記を使う。",
      ],
      constraints: ["トップとフッターの二重導線を避ける。"],
      interactions: ["一覧タップ → 詳細 → 戻るの3ステップで主要操作が完結する。"],
      detectionNotes: "390px light/dark でデモ Before/After を axe 走査。",
      sourceIds: ["ooui-design-book", "nng-heuristics", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "TabView は名詞 3〜5。各タブ内 NavigationStack で Collection → Single。",
        "iPad は NavigationSplitView で2ペイン。",
      ],
      constraints: ["動詞専用 View を主要フローに増やさない。"],
      interactions: ["Single 上でスワイプアクションより明示ボタンで破壊的操作を確認。"],
      detectionNotes: "Tab ケース数テストと OOUI デモの操作パスを XCUITest 化。",
      sourceIds: ["apple-hig", "apple-hig-navigation", "ooui-design-book"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Bottom navigation に名詞タブ。ListDetailPaneScaffold で大画面2ペイン。",
        "TopAppBar アクションに編集・削除を集約。",
      ],
      constraints: ["Navigation drawer だけに主要機能を隠さない。"],
      interactions: ["システムバックは Single → Collection のみ。"],
      detectionNotes: "NavHost depth と bottom item 数を Compose テストで検証。",
      sourceIds: ["material-3-navigation", "material-3", "ooui-design-book"],
    },
  },
  checklist: [
    "最上位ナビやトップの入口が動詞ではなく主要な名詞で整理されているか。",
    "同じ一覧・同じ詳細への導線が1画面に二重に並んでいないか。",
    "オブジェクトの Single から編集・状態変更・削除が直接できるか（動詞専用画面に逃げていないか）。",
  ],
  relatedThemeIds: ["10", "11", "49", "14"],
  sourceIds: ["ooui-design-book", "nng-ia-basics", "nng-heuristics", "material-3-navigation"],
  designEngineering: {
    verdict: "幅・深さ・重複導線・ルート形状は定式化できる。主オブジェクトの選定は人が決める。",
    summary: "N ≈ b^d；OOUI では b ≤ 5、d ≈ 2（Collection→Single）。重複 href は集合演算で検出。",
    formalizableShare: 0.58,
    definitions: [
      { term: "breadth (b)", meaning: "最上位ナビの主要オブジェクト（名詞）の個数。推奨 3〜5。" },
      {
        term: "depth (d)",
        meaning: "そのオブジェクトから詳細までの階層深さ。OOUI では 2 が目安。",
      },
      { term: "N", meaning: "b^d による到達画面数のオーダー感。深さ増加が指数で画面を増やす。" },
      {
        term: "canonical route",
        meaning: "同一データへの正準 pathname／route。1画面に1表示ブロック。",
      },
    ],
    codeExample: {
      language: "typescript",
      title: "幅・深さの予算",
      source: IA_BREADTH_TS,
    },
    boundary: {
      computable: [
        "b ≤ 5 のナビ項目数",
        "d のグラフ深さ警告",
        "同一 href の重複 DOM ノード",
        "books と books/:id のルート対の有無",
      ],
      tunable: ["主要オブジェクトを 4 か 5 にする閾値", "マスターディテールを 1024px から出すか"],
      humanJudgment: [
        "どの名詞を独立オブジェクトにするか",
        "親子（本と読書記録）の粒度",
        "ウィザードをタスク指向のまま残すか",
      ],
    },
    lanes: {
      "web-desktop": {
        notes: "2ペイン時は breadth を視覚的に維持し、動詞は Single 右ペインに集約。",
        formula: "N = b^d、b ≤ 5、d ≈ 2",
      },
      "web-mobile": {
        notes: "幅1列では b をタブまたは drawer 1 段に圧縮。深さはスタックのみ。",
        formula: "重複 pathname リンク数 ≤ 1 per view",
      },
      ios: {
        notes: "TabView breadth ≤ 5。NavigationStack depth 警告 4 以上。",
        formula: "PrimaryObjectTab cases ≤ 5",
      },
      android: {
        notes: "BottomNavigation breadth ≤ 5。ListDetail で d=2 を画面上同時に。",
        formula: "NavGraph list→detail エッジが主要オブジェクトごとに1対",
      },
    },
  },
} satisfies CompleteTheme;
