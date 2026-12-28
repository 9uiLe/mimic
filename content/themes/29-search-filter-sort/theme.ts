import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "29",
  slug: "29-search-filter-sort",
  status: "complete",
  category: "ia-flow",
  title: { ja: "検索・絞り込み・並び替えのUX", en: "Search, Filter & Sort" },
  summary:
    "0 件の行き止まりを防ぎ、適用中フィルターを可視化し、条件緩和で探索を続けられる検索・ファセット・並び替え設計を学びます。",
  tldr: {
    lead: "検索UXの勝負は『0件のとき』と『絞り込みの可視化』で決まる",
    body: "適用中条件をチップで常時表示し、0 件時にはどの条件を緩めれば何件見つかるかを示す。Filter と Sort の役割を分け、入力は debounce で守る。",
  },
  sharedPrinciples: [
    "適用中フィルターは検索欄の直下に × 付きチップで見せる。",
    "0 件画面は行き止まりにせず、件数付きの緩和ボタンを出す。",
    "シート内でヒット件数プレビューを見せ、適用後の空振りを減らす。",
    "並び替えは件数を変えない。初期並び順の設計が体験の大半を決める。",
  ],
  termIds: [
    "faceted-search",
    "active-filter-chips",
    "zero-results-recovery",
    "facet-counts",
    "autosuggest-recent-queries",
    "filter-vs-sort",
  ],
  demos: [
    {
      id: "search-filter",
      title: "具体例：0 件行き止まりとチップ回復の Before / After",
      caption:
        "カフェ一覧でフィルターチップの × と条件緩和ボタンがリアルな件数を更新する様子を確かめられます。",
      file: "demos/SearchFilterDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "フィルターをモーダルに閉じ込むと、0 件になった瞬間に何が効いているか分からず、ユーザーはアプリにデータがないと誤解して離脱します。",
    cognitiveOrStructural:
      "再認は想起より容易です。ユーザーは数分前の条件を覚えていないため、現在状態が見え、次の手が 1 タップで示されていれば探索を続けられます。",
    whyItSolves: "チップと緩和提案で探索ループが途切れず、試行錯誤がストレスから発見に変わります。",
    practicalPrinciples:
      "0 件は例外ではなく通常状態として設計する。デフォルトの Sort は多くのユーザーが触らない前提で最適化する。",
  },
  engineering: {
    conclusion:
      "ゼロ件率・空状態 CTA・debounce 欠如は検知できるが、ファセット優先順位と関連度は自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "ゼロ件発生率の急増",
        detect: "possible",
        autofix: "impossible",
        tools: ["検索ログ集計", "アラート"],
        notes: "率は測れる。原因は辞書・在庫など多様。",
      },
      {
        target: "0 件画面の緩和・解除アクション",
        detect: "possible",
        autofix: "impossible",
        tools: ["Playwright", "XCUITest", "Espresso"],
        notes: "CTA 存在は UI テスト可能。文言の最適化は人の判断。",
      },
      {
        target: "入力ごとの過剰 API 呼び出し",
        detect: "possible",
        autofix: "possible",
        tools: ["SearchCoordinator", "ネットワーク E2E"],
        notes: "debounce とキャンセルは共通化できる。",
      },
      {
        target: "ファセット露出順・関連度スコア",
        detect: "impossible",
        autofix: "impossible",
        tools: ["検索ログ分析", "事業レビュー"],
        notes: "意図はスキーマだけからは導けない。",
      },
    ],
    rootCauses: [
      "表記揺れ：ユーザーの言葉と DB カラムのギャップ。",
      "過剰緩和：無関係な結果を出すと信頼を損なう。",
      "モバイルの空間トレードオフ：チップ数と並び替えの配置。",
    ],
    realisticApproach:
      "検索コーディネータで debounce・件数プレビュー・緩和サジェスト API を共通化し、画面はチップと空状態だけ実装する。",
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
    "絞り込み適用後も有効条件が一目で分かり、1 タップで個別解除できるか。",
    "0 件時に緩和やリセットの具体的次アクションが提示されているか。",
    "シート内でヒット件数が見え、適用後の空振り 0 件を防げているか。",
  ],
  relatedThemeIds: ["03", "13", "14", "26"],
  sourceIds: ["nng-faceted-search", "nng-site-search", "baymard-zero-results", "nng-heuristics"],
} satisfies CompleteTheme;
