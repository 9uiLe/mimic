import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "14",
  slug: "14-progressive-disclosure",
  status: "complete",
  category: "ia-flow",
  title: { ja: "認知負荷の削減", en: "Progressive Disclosure" },
  summary:
    "ユーザーに一度に処理させる情報量を制御し、初心者にはシンプルに、上級者には深く使える UI を両立させる段階的開示の設計を学びます。",
  tldr: {
    lead: "「全部見せる」のではなく「今必要なものだけ見せ、残りは必要時に開かせる」",
    body: "段階的開示（Progressive Disclosure）は、8割のユーザーが使う主要オプションだけを初期表示し、低頻度の詳細設定をアコーディオンや次階層へ退避させる手法です。機能を削らずに認知負荷を劇的に下げられます。",
  },
  sharedPrinciples: [
    "開示の階層は原則2段階までに留め、3段以上の折り畳みは宝探しにしない。",
    "1層目に残す項目は開発者の好みではなく利用ログの頻度で決める。",
    "展開トリガーには「詳細設定（9項目）」のように中身が予測できるラベルを付ける。",
    "スマートデフォルトを敷き、変更したい人だけが詳細を開いて上書きできるようにする。",
  ],
  termIds: [
    "progressive-disclosure",
    "cognitive-load",
    "extraneous-cognitive-load",
    "smart-defaults",
    "paradox-of-choice",
    "chunking",
    "working-memory-limit",
  ],
  demos: [
    {
      id: "filter-disclosure",
      title: "具体例：検索フィルタの Before / After",
      caption:
        "12項目をフラットに並べる Before と、主要3項目＋展開可能な詳細条件の After を切り替えて比較できます。",
      file: "demos/FilterDisclosureDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "プロダクトが成長すると特定顧客向けのオプションが次々追加され、全部1画面に置くと全ユーザーにとってノイズが増殖します。",
    cognitiveOrStructural:
      "人間が同時に意識に保持できる情報の塊はおよそ4個前後です。12個の独立した判断項目が並ぶと、仕分けだけでワーキングメモリが枯渇し、本来の目的に辿り着く前に離脱します。",
    whyItSolves:
      "利用の80%を占める20%を1層目に置き、残りを「詳細設定」という1チャンクに畳むことで初期画面の判断コストを最小化できます。「詳細設定」というラベル自体が、深い設定もできるという安心感を与えます。",
    practicalPrinciples:
      "低頻度項目を最初から並べない。デフォルトで進める。折り畳みラベルは「その他」ではなく意味のある名前にする。",
  },
  engineering: {
    conclusion:
      "1画面のコントロール数過多や Disclosure の過度なネストは検知できるが、何を1層目に残すかとスマートデフォルトはプロダクト判断であり自動化できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "1画面のインタラクティブ要素過多",
        detect: "partial",
        autofix: "impossible",
        tools: ["UI ツリースキャン", "Playwright", "View 階層解析"],
        notes: "表示中の入力要素数をカウントし閾値警告できる。",
      },
      {
        target: "Disclosure の過度なネスト（3層以上）",
        detect: "possible",
        autofix: "impossible",
        tools: ["AST 解析", "コンポーネント Lint"],
        notes: "ネスト深さを静的に禁止できる。",
      },
      {
        target: "1層目に残すべき項目の選定",
        detect: "impossible",
        autofix: "impossible",
        tools: ["利用頻度分析", "プロダクト判断"],
        notes: "ログとビジネス上の重要度が必要。",
      },
      {
        target: "スマートデフォルト値の決定",
        detect: "impossible",
        autofix: "impossible",
        tools: ["A/B テスト", "ユーザビリティテスト"],
        notes: "誤操作リスクとのトレードオフは人が決める。",
      },
    ],
    rootCauses: [
      "Toggle や Picker はどれも同じ UI 部品であり、利用頻度90%の項目と1%の項目をコードから見分けられない。",
      "単純に「4番目以降を自動で畳む」と頻出項目が隠れて操作ステップが増える。",
      "畳んだ塊の命名は情報設計そのものであり、機械には語彙を選べない。",
    ],
    realisticApproach:
      "表示中のコントロール密度と Disclosure ネストは CI で警告し、優先度付けとデフォルト値はログとレビューで決める。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "Playwright", "ESLint"],
      impossibleReason: "どのフィールドが8割のユーザーに必要かは利用データと意図の判断が必要。",
      guardrails: [
        "<details> / accordion で2段階までに留め、フラットな長フォームを避ける。",
        "展開トリガーは button で、ラベルに含まれる項目数を示す。",
      ],
      codeExample: {
        language: "html",
        title: "Web の details で段階的開示",
        source: `<form>
  <fieldset>
    <legend>よく使う条件</legend>
    <label>並び順 <select name="sort">…</select></label>
    <label><input type="checkbox" name="inStock" checked> 在庫ありのみ</label>
  </fieldset>
  <details>
    <summary>詳細条件（出品元・配送など・9項目）</summary>
    …
  </details>
</form>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright 390px", "axe-core"],
      impossibleReason: "片手操作で開くまでのステップ増は、画面の緊急度次第で許容が変わる。",
      guardrails: [
        "主要フィルタは最初の1画面に収め、スクロール量を抑える。",
        "展開パネルはフォーカスを移し、閉じる操作を明確にする。",
      ],
      codeExample: {
        language: "css",
        title: "折り畳み領域の視覚的分離",
        source: `.filter-primary { display: flex; flex-direction: column; gap: var(--space-8); }
.filter-advanced { margin-block-start: var(--space-16); padding: var(--space-16); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftUI Preview", "XCUITest", "Accessibility Audit"],
      impossibleReason: "Section の分割基準は利用頻度データと HIG の文脈判断が必要。",
      guardrails: [
        "DisclosureGroup で低頻度項目をまとめ、Form の Section 数を抑える。",
        "Picker と Toggle は1層目に必要最小限だけ置く。",
      ],
      codeExample: {
        language: "swift",
        title: "Primary と Secondary を構造で分ける",
        source: `Section("よく使う条件") {
  Picker("並び順", selection: $sortOrder) { … }
  Toggle("在庫ありのみ", isOn: $onlyInStock)
}
Section {
  DisclosureGroup("詳細条件（出品元・配送など）", isExpanded: $showAdvanced) {
    Toggle("公式出品のみ", isOn: $onlyOfficial)
  }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose UI Test", "Layout Inspector"],
      impossibleReason: "ExpandedCard の初期状態はタスクの緊急度とユーザー層で変わる。",
      guardrails: [
        "Material 3 の Expandable や Modal bottom sheet で詳細を隔離する。",
        "主要 Chip / Filter は画面上部の固定数に限定する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose で展開可能な詳細ブロック",
        source: `var expanded by remember { mutableStateOf(false) }
Column {
  PrimaryFilters()
  TextButton(onClick = { expanded = !expanded }) {
    Text("詳細条件を表示（残り9項目）")
  }
  AnimatedVisibility(expanded) { AdvancedFilters() }
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "長い設定フォームは折り畳みと段階的ウィザードでチャンクする。",
        "初期表示の選択肢数は4±1チャンクを上限の目安にする。",
      ],
      constraints: [
        "すべてのフィルタをサイドバーに常時露出させない。",
        "「その他」だけのラベルは中身を予測できず離脱を招く。",
      ],
      interactions: [
        "キーボードで展開・折り畳みできる。",
        "展開後もフォーカス順が論理的な流れを保つ。",
      ],
      detectionNotes: "DOM 上の input/select 数と details ネスト深さを静的・E2E で数える。",
      sourceIds: ["nng-progressive-disclosure", "nng-heuristics"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "狭い幅では縦積みでも、主要3〜5項目だけを最初に見せる。",
        "低頻度項目は別シートや details へ退避する。",
      ],
      constraints: [
        "初回表示で全12項目を Chip 化しない。",
        "タップして開く回数は2回以内を目安にする。",
      ],
      interactions: [
        "展開トリガーのタップ領域を十分に取る。",
        "開いた詳細を閉じる操作を明示する。",
      ],
      detectionNotes: "390px の Playwright で初回ビューポート内のインタラクティブ数を計測する。",
      sourceIds: ["nng-progressive-disclosure", "nng-heuristics"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "HIG の段階的開示に沿い、Form + DisclosureGroup で2層に分ける。",
        "ナビゲーション階層を深くしすぎず、同階層で展開する。",
      ],
      constraints: [
        "List 内に同等見た目の Toggle が10個並ぶ配置を避ける。",
        "DisclosureGroup を3段以上ネストしない。",
      ],
      interactions: [
        "VoiceOver で「詳細条件」が先に読まれ、展開後に子項目へ進める。",
        "スマートデフォルトがあれば操作なしで進める。",
      ],
      detectionNotes:
        "SwiftUI View ツリーの DisclosureGroup 深さと Form 内コントロール数を Lint する。",
      sourceIds: ["nng-progressive-disclosure", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material の Expand / Collapse パターンで詳細を隔離する。",
        "FilterChip は頻出のものだけ露出し、残りは Modal へ。",
      ],
      constraints: [
        "設定画面を1つの長い Column に並べ替えない。",
        "初期展開で画面の半分を詳細設定が占めないようにする。",
      ],
      interactions: [
        "TalkBack で展開トリガーの役割が分かる。",
        "展開状態は状態保存で戻り先を維持できる。",
      ],
      detectionNotes:
        "Compose の LazyColumn 内インタラクション数と AnimatedVisibility ネストを検査する。",
      sourceIds: ["nng-progressive-disclosure", "material-3"],
    },
  },
  checklist: [
    "最初から並んでいる設定のうち、8割のユーザーが触らない低頻度項目が混ざっていないか。",
    "スマートデフォルトを設定し、判断しなくてもそのまま進める状態になっているか。",
    "詳細を隠すトリガーの文言が、開いた先にある項目を予測できるラベルになっているか。",
  ],
  relatedThemeIds: ["11", "12", "13", "16"],
  sourceIds: ["nng-progressive-disclosure", "nng-heuristics"],
} satisfies CompleteTheme;
