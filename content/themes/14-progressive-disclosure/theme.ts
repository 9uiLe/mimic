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
    "最初から並んでいる設定のうち、8割のユーザーが触らない低頻度項目が混ざっていないか。",
    "スマートデフォルトを設定し、判断しなくてもそのまま進める状態になっているか。",
    "詳細を隠すトリガーの文言が、開いた先にある項目を予測できるラベルになっているか。",
  ],
  relatedThemeIds: ["11", "12", "13", "16"],
  sourceIds: ["nng-progressive-disclosure", "nng-heuristics"],
} satisfies CompleteTheme;
