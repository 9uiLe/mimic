import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "11",
  slug: "11-navigation-design",
  status: "complete",
  category: "ia-flow",
  title: { ja: "ナビゲーション設計", en: "Tab / Stack / Modal" },
  summary:
    "モバイルアプリにおける画面遷移の3大プリミティブ（Tab・Stack・Modal）の役割分担と、ユーザーが現在地を見失わない構造設計を学びます。",
  tldr: {
    lead: "遷移手段は「情報の関係性」で決める",
    body: "Tab は並列な主要機能の切り替え、Stack は親子・詳細への深掘り、Modal は完了か破棄で終わる一時タスクの隔離に使い分けます。ハンバーガーに主要機能を隠したり Modal を乱用すると、空間モデルが崩れて迷子になります。",
  },
  sharedPrinciples: [
    "下部タブは3〜5個に絞り、並列なトップ階層だけを置く。",
    "Modal の上に Modal を重ねない。詳細閲覧は Stack で開く。",
    "どの画面でも、タブ・戻る・タイトルから現在地が1秒で分かるようにする。",
  ],
  termIds: [
    "navigation-architecture",
    "flat-navigation",
    "hierarchical-navigation",
    "modal-presentation",
    "wayfinding",
    "navigation-depth",
    "spatial-memory",
  ],
  demos: [
    {
      id: "nav-primitives",
      title: "具体例① 遷移プリミティブ（触って確かめる）",
      caption: "Tab・Stack・Modal を切り替え、それぞれの開き方と閉じ方の違いを操作で確認できます。",
      file: "demos/NavigationPrimitivesDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "nav-compare",
      title: "具体例② 迷子構造 vs 役割分離",
      caption:
        "ハンバーガーと多重モーダルの Before と、Tab + Stack + 単層 Modal の After を比較します。",
      file: "demos/NavigationCompareDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "スマホは1画面に1文脈しか表示できません。遷移ルールが曖昧だと「戻ったらどこへ行くか」「さっきの画面は消えたか」という不安と迷子が起きます。",
    cognitiveOrStructural:
      "人は遷移アニメーションの方向を物理空間として記憶します。横スライドは奥へ、下からのシートは上に重ね、タブ切り替えは別の部屋へ、と無意識に解釈します（空間記憶）。",
    whyItSolves:
      "並列なら Tab、親子なら Stack、中断タスクなら Modal と一貫させると、説明を読まずとも戻る・閉じる操作を予測できます。ナビゲーション深度を抑え、ウェイファインディングの手がかりを常時見せます。",
    practicalPrinciples:
      "主要機能をハンバーガーに隠さない。詳細を Modal で開かない。設定の奥深くへの導線は Stack で深さを可視化し、編集セッションだけ Modal に隔離する。",
  },
  engineering: {
    conclusion:
      "タブ数超過や多重モーダルなど構造ルール違反は検知できるが、どの遷移が適切かは自動化できない。Router の型で単層モーダルを強制し、グラフ深さはテストで警告する。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "タブ数超過（6個以上）",
        detect: "possible",
        autofix: "impossible",
        tools: ["Enum ケース数テスト", "ルート定義の静的カウント"],
        notes: "TabView の子数は数えられる。",
      },
      {
        target: "モーダルの多重ネスト",
        detect: "possible",
        autofix: "impossible",
        tools: ["Router 状態型", "UI テスト"],
        notes: "activeModal を Optional 1つにすればコンパイル時に防げる。",
      },
      {
        target: "Stack の過度な深掘り（4階層以上）",
        detect: "partial",
        autofix: "impossible",
        tools: ["遷移グラフ解析", "E2E 深さ計測"],
        notes: "警告は出せるが統合は人間の設計が必要。",
      },
      {
        target: "Tab / Stack / Modal の採択妥当性",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザビリティテスト", "利用頻度分析"],
        notes: "利用文脈と事業優先度が前提になる。",
      },
    ],
    rootCauses: [
      "利用頻度の文脈欠如。画面定義だけでは毎日の Tab か年1回の設定か判別できない。",
      "タスク境界の曖昧さ。閲覧の延長か編集セッションかはドメイン意図に依存する。",
      "自動修正の危険性。Modal を Stack に機械置換すると破棄確認や完了設計が欠落しデータ損失を招く。",
    ],
    realisticApproach:
      "Router の状態を Tab + 各タブの NavigationPath + 単一 Modal に制限し、レビューで遷移タイプの説明を必須にする。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
    },
    ios: {
      status: "applies",
      role: "applies",
    },
    android: {
      status: "applies",
      role: "applies",
    },
  },
  checklist: [
    "その画面遷移は「並列（Tab）」「親子詳細（Stack）」「完了/破棄のある一時タスク（Modal）」のどれに該当するか説明できるか。",
    "Modal の上からさらに別の Modal やフルスクリーンカバーを開いていないか。",
    "どの画面でも「今どのタブにいて、どこへ戻れるか」がタイトル・戻る・選択中タブから1秒で分かるか。",
  ],
  relatedThemeIds: ["09", "10", "12", "18"],
  sourceIds: [
    "apple-hig-tab-bars",
    "apple-hig-navigation",
    "material-3-navigation",
    "nng-heuristics",
  ],
} satisfies CompleteTheme;
