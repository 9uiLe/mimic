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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright", "ESLint", "ルート定義解析"],
      impossibleReason: "SPA の情報構造上、並列と階層のどちらに置くかはプロダクト判断。",
      guardrails: [
        "主要セクションは常時見えるグローバルナビかタブに置き、残りだけハンバーガーにする。",
        "dialog は一時タスクに限定し、詳細閲覧はルート階層で戻れるようにする。",
      ],
      codeExample: {
        language: "html",
        title: "Web で並列ナビと階層リンクを分ける",
        source: `<nav aria-label="主要">
  <a href="/home" aria-current="page">ホーム</a>
  <a href="/search">検索</a>
</nav>
<main>
  <a href="/articles/42">記事詳細へ</a>
</main>
<dialog>
  <form method="dialog">
    <button value="cancel">キャンセル</button>
    <button value="save">保存</button>
  </form>
</dialog>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright 390px", "ルート深さ計測"],
      impossibleReason: "モバイル Web でもメニュー隠蔽の是非は利用頻度次第。",
      guardrails: [
        "下部の tab bar 相当で主要3〜5導線を常時表示する。",
        "フルスクリーン overlay の多重表示を禁止する。",
      ],
      codeExample: {
        language: "css",
        title: "下部タブとモーダル層の分離",
        source: `.app-tabbar { position: sticky; bottom: 0; display: flex; gap: var(--space-8); }
.route-stack { min-height: 100dvh; }
.modal-layer:has(.modal-layer) { /* 二重モーダルをレビューで禁止 */ }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "XCUITest", "ユニットテスト"],
      impossibleReason: "HIG に沿っていても、どの画面を Tab に昇格するかは事業判断。",
      guardrails: [
        "TabView のルートは5個以下。各タブは独自の NavigationStack を持つ。",
        "sheet は1枚のみ。fullScreenCover の連鎖を作らない。",
      ],
      codeExample: {
        language: "swift",
        title: "単層モーダルとタブ上限を型で強制する",
        source: `enum AppTab: CaseIterable, Hashable {
    case home, search, notifications, profile
}

@Observable
final class AppRouter {
    var selectedTab: AppTab = .home
    var paths: [AppTab: NavigationPath] = [:]
    var activeModal: ModalRoute? = nil

    func present(_ modal: ModalRoute) {
        guard activeModal == nil else { return }
        activeModal = modal
    }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose Navigation Test", "detekt"],
      impossibleReason:
        "Material の NavigationRail / Bar の使い分けは画面サイズと頻度の設計が必要。",
      guardrails: [
        "Bottom navigation の項目は3〜5個。詳細は NavHost で階層化する。",
        "Dialog を Dialog の上に重ねない。編集は単一ダイアログで完了させる。",
      ],
      codeExample: {
        language: "kotlin",
        title: "NavHost と単一ダイアログ状態",
        source: `class AppState {
    var selectedTab: TopTab = TopTab.Home
    val backStacks = mutableMapOf<TopTab, List<String>>()
    var dialog: DialogRoute? = null

    fun showDialog(route: DialogRoute) {
        check(dialog == null) { "Only one modal at a time" }
        dialog = route
    }
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "主要カテゴリはサイドバーやトップタブで常時見せ、稀な設定だけ階層の奥に置く。",
        "ブラウザの戻るとアプリ内履歴のどちらが効くか一貫させる。",
      ],
      constraints: [
        "広い画面でもハンバーガーだけに主要導線を閉じ込めない。",
        "モーダルダイアログを詳細閲覧に使うと戻る期待とずれる。",
      ],
      interactions: [
        "フォーカス管理でモーダルを開いたらトラップし、閉じたら元のリンクへ戻す。",
        "現在地は aria-current と見出しで示す。",
      ],
      detectionNotes:
        "ルートツリーの深さと dialog のネストを静的解析し、Playwright で主要導線のクリック数を計測する。",
      sourceIds: ["nng-heuristics", "wcag-name-role-value", "material-3-navigation"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "下部固定のタブ相当で主要機能を露出し、深い設定は Stack 的なパンくずで示す。",
        "overlay の多重表示を避け、一時タスクは1枚のシートで完結させる。",
      ],
      constraints: [
        "アドレスバーの出入りで下部ナビの位置がずれないよう sticky と safe-area を使う。",
        "スワイプ戻るとアプリ内戻るが競合しないようにする。",
      ],
      interactions: [
        "タブ切り替えで各タブのスクロール位置を保持する。",
        "モーダルはキャンセルと保存の二択で閉じる。",
      ],
      detectionNotes: "390px でタブ数とモーダル層の深さを E2E 計測する。",
      sourceIds: ["material-3-navigation", "wcag-name-role-value", "nng-heuristics"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "TabView と NavigationStack を組み合わせ、各タブが独立したスタックを持つ。",
        "sheet は作成・フィルタなど短いタスクだけに使う。",
      ],
      constraints: [
        "タブバーを一部画面だけ隠すと現在地が消える。",
        "エッジスワイプ戻りが効かない Modal 閲覧は避ける。",
      ],
      interactions: [
        "戻るはナビゲーションバーとスワイプで一貫させる。",
        "Modal はドラッグで dismiss できる場合も、完了と破棄の意味を明確にする。",
      ],
      detectionNotes: "Tab 数のアサートと sheet 同時表示の UI テストを行う。",
      sourceIds: ["apple-hig-tab-bars", "apple-hig-navigation", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Navigation bar / rail で並列トップを見せ、詳細は NavHost でドリルダウンする。",
        "Dialog は単一。フルスクリーン遷移は編集タスクに限定する。",
      ],
      constraints: [
        "システムバックはスタックと一致させる。",
        "6項目以上の bottom navigation は避ける。",
      ],
      interactions: [
        "予測的バックのプレビューがスタックと矛盾しないこと。",
        "トップ切り替えで各タブの状態を保持する。",
      ],
      detectionNotes: "Navigation graph の最大深さと dialog ルートの重複を Lint する。",
      sourceIds: ["material-3-navigation", "material-3", "android-a11y-apps"],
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
