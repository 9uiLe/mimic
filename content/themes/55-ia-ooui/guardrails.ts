import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "ia-top-nav-item-count",
    themeId: "55",
    title: "最上位ナビ・タブの項目数が主要オブジェクト（名詞）のみで 5 以下である",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    threshold: {
      "web-desktop": "ヘッダー主要リンク ≤ 5",
      "web-mobile": "ボトム／ドロワー主要項目 ≤ 5",
      ios: "TabView ケース数 ≤ 5",
      android: "BottomNavigation 項目数 ≤ 5",
    },
    tools: {
      "web-desktop": ["ルート定義の静的カウント", "Playwright リンク数アサート"],
      "web-mobile": ["390px レイアウトテスト"],
      ios: ["Tab enum ケース数ユニットテスト"],
      android: ["NavigationBar item 数 Compose テスト"],
    },
    rationale:
      "動詞メニューが増えると項目数が膨らむ。名詞ベースでも 5 超は OOUI の幅制約から外れるため CI で警告できる。",
    sourceIds: ["ooui-design-book", "material-3", "apple-hig"],
  },
  {
    id: "ia-duplicate-href-entry",
    themeId: "55",
    title: "同一データ一覧への重複導線（同一 href／route）が1画面に二重出現しない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "同一 pathname のカード／リンクは1ブロックのみ",
      "web-mobile": "同上",
    },
    tools: {
      "web-desktop": ["DOM 重複 href 検査", "E2E スナップショット"],
      "web-mobile": ["Playwright 390px"],
      ios: ["ディープリンクグラフ Lint"],
      android: ["NavGraph 重複 destination 検査"],
    },
    rationale:
      "正準入口の一意性はリンクパターンの重複として機械検出できる。どれを残すかは設計判断。",
    sourceIds: ["nng-ia-basics", "nng-heuristics"],
  },
  {
    id: "ia-collection-single-route-shape",
    themeId: "55",
    title: "主要オブジェクトごとに /objects と /objects/:id の Collection→Single ルート形状がある",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Next/React Router パターン Lint"],
      "web-mobile": ["同上"],
      ios: ["NavigationStack パス形状レビュー＋スナップショット"],
      android: ["NavHost ルート命名規約 Lint"],
    },
    rationale:
      "RESTful な名詞パスと OOUI は一致しやすい。ルート命名から形状候補は拾えるが、名詞の選定自体は人が決める。",
    sourceIds: ["ooui-design-book", "material-3-navigation"],
  },
  {
    id: "ia-verb-only-screen-smell",
    themeId: "55",
    title: "動詞のみの画面タイトル・ルート名（change-status 等）が主要フローに混在しない",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["ルート名・見出し語彙 Lint", "i18n キー辞書"],
      "web-mobile": ["同上"],
      ios: ["String catalog タイトル grep"],
      android: ["strings.xml 動詞パターン lint"],
    },
    rationale:
      "ウィザード等の例外はあるが、主要オブジェクトフローに動詞専用画面が増える匂いは語彙・パスから警告できる。",
    sourceIds: ["ooui-design-book", "nng-heuristics"],
  },
];
