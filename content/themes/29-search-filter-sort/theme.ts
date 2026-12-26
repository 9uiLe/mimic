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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe-core", "検索ログ"],
      impossibleReason:
        "デスクトップではサイドバーにファセットを常時見せられるが、何を上に出すかは文脈依存。",
      guardrails: [
        "サイドバーのチェックボックスとチップの状態を同期する。",
        "URL クエリにフィルター状態を映し、共有可能にする。",
      ],
      codeExample: {
        language: "typescript",
        title: "緩和サジェストの計算",
        source: `function buildRelaxations(
  current: SearchFilter,
  countFor: (f: SearchFilter) => number,
): RelaxationSuggestion[] {
  /* 条件を1つ外したときの件数を降順で返す */
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "Lighthouse", "axe target-size"],
      impossibleReason: "チップを何個まで横スクロールにするかは情報密度の判断。",
      guardrails: [
        "フィルターシートを閉じたあともチップで現在有効条件を見せる。",
        "緩和ボタンは 44px 以上のタップ領域を確保する。",
      ],
      codeExample: {
        language: "css",
        title: "チップ列の折り返し",
        source: `.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}
.filter-chip {
  min-height: 44px;
  border-radius: 999px;
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["XCUITest", "SwiftUI .searchable", "os_log 検索計測"],
      impossibleReason: "NavigationStack と sheet の組み合わせは画面ごとに異なる最適解がある。",
      guardrails: [
        "filterChip を一覧直上に置き、UIEditMenu と競合させない。",
        "ゼロ件時は ContentUnavailableView に緩和アクションを載せる。",
      ],
      codeExample: {
        language: "swift",
        title: "Swift で緩和候補を組み立てる",
        source: `struct SearchFilter: Equatable {
  var area: String?
  var maxPrice: Int?
  var openNowOnly: Bool
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Material SearchBar", "Firebase Analytics"],
      impossibleReason: "ModalBottomSheet の階層は画面サイズとファセット数で変わる。",
      guardrails: [
        "FilterChip を LazyRow で横スクロール可能にしつつ、解除は 1 タップ。",
        "EmptyStates に件数付きボタンを必ず含める。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose で件数プレビュー",
        source: `@Composable
fun FacetRow(count: Int, label: String, selected: Boolean, onToggle: () -> Unit) {
  Text("$label ($count)")
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "左サイドにファセット、右に結果。キーボードでチップ解除まで到達できる。",
        "Sort はテーブルヘッダーかツールバーに固定し Filter と混同しない。",
      ],
      constraints: [
        "広い画面でも 0 件時の緩和は結果ペインの中央に置く。",
        "URL 同期時にブラウザ戻るでフィルターが復元されること。",
      ],
      interactions: [
        "hover で facet count を足すのはよいが、チップで状態が読めること。",
        "Enter で検索実行、Esc でシートを閉じる。",
      ],
      detectionNotes: "Playwright で URL とチップ表示の一致、0 件 CTA を検査。",
      sourceIds: ["nng-faceted-search", "nng-site-search", "nng-heuristics"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "検索バー直下にチップ列。シートは設定用、状態は常に見える。",
        "Sort は結果件数の横にテキストボタン程度の視覚的重み。",
      ],
      constraints: [
        "キーボード表示でチップが隠れないようスクロールコンテナを設計。",
        "横スクロールチップにもフォーカス順を付ける。",
      ],
      interactions: [
        "チップ × は親指ゾーン内で押しやすい大きさにする。",
        "緩和ボタン押下後は結果リストへスクロールを戻す。",
      ],
      detectionNotes: "390px Playwright で 0 件→緩和→件数一致を E2E する。",
      sourceIds: ["baymard-zero-results", "nng-faceted-search", "nng-site-search"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        ".searchable と navigationDestination で探索深度を浅く保つ。",
        "SF Symbols の slider ではなく、適用中条件は言語化されたチップで見せる。",
      ],
      constraints: [
        "Dynamic Type でチップが折り返してもタップ領域が潰れないこと。",
        "VoiceOver で「適用中のフィルター」を先に読む。",
      ],
      interactions: [
        "Pull to refresh は検索クエリを維持したまま再フェッチ。",
        "シートの適用前にヒット件数をフッターに表示。",
      ],
      detectionNotes: "XCUITest でチップ解除と緩和後のセル数を検証。",
      sourceIds: ["nng-faceted-search", "apple-hig-layout", "baymard-zero-results"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "SearchBar + FilterChip を Scaffold 上に固定。FAB は探索を妨げない位置に。",
        "Material の menu だけに Sort を隠さず、結果ヘッダーに明示する。",
      ],
      constraints: [
        "fontScale 拡大で緩和ボタンが折り返しても 44dp を下回らない。",
        "TalkBack の軌跡が論理順（クエリ→チップ→結果）になること。",
      ],
      interactions: [
        "バックキーでフィルターシートを閉じるが状態はチップに残す。",
        "スワイプ削除はリスト項目のみ。チップは × ボタンで明示解除。",
      ],
      detectionNotes: "Compose UI Test で空状態ボタンと件数表示をアサート。",
      sourceIds: ["material-3", "nng-faceted-search", "baymard-zero-results"],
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
