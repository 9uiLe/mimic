import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "08",
  slug: "08-state-design",
  status: "complete",
  phase: 2,
  title: { ja: "状態設計", en: "Loading / Empty / Error / Partial" },
  summary:
    "データが揃っている理想の画面だけでなく、読み込み中・0件・失敗・一部だけ取得できた、という状態をどう設計するかを学びます。同じ注文履歴画面で、素朴な実装と丁寧な設計を切り替えて比べられます。",
  tldr: {
    lead: "画面は「データがある状態」だけで完成しない",
    body: "状態設計とは、Loading / Empty / Error / Partial ごとに、ユーザーが「今どうなっているか」「次に何をすればいいか」を理解できるように画面を設計することです。",
  },
  sharedPrinciples: [
    "画面ごとに状態の一覧を作り、理想状態と一緒にレビューする。",
    "Empty は原因別に分け、次の行動を示す。",
    "エラー文は何が起きたか・なぜか・どうすればよいかを日常語で書く。",
    "一部が失敗しても、取得済みデータは消さない。",
  ],
  termIds: [
    "state-design",
    "loading-state",
    "skeleton-screen",
    "empty-state",
    "error-state",
    "partial-state",
    "visibility-system-status",
  ],
  demos: [
    {
      id: "order-history",
      title: "具体例 4つの状態を切り替えて比較",
      caption: "Loading / Empty / Error / Partial を選び、Before と After の反応の差を確かめられます。",
      file: "demos/OrderHistoryDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "デザイン案はデータが揃った画面だけが描かれがちで、読み込み中は空白、0件は無表示、失敗は例外文字列のままという実装になります。",
    cognitiveOrStructural:
      "フィードバックがないと待つべきかやり直すべきか判断できず、内部エラーコードは不安だけを残します。",
    whyItSolves:
      "スケルトン・エンプティ・エラー・部分状態で状況と次の行動を渡せば、推測と離脱が減ります。",
    practicalPrinciples:
      "LoadableState のような enum で Partial を独立ケースにし、表示の作り忘れをコンパイルで防ぐ。",
  },
  engineering: {
    conclusion:
      "状態の抜けは型とテストでかなり防げるが、文言と回復手段の良し悪しは人が判断する。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "状態分岐の網羅性",
        detect: "possible",
        autofix: "impossible",
        tools: ["TypeScript exhaustive switch", "Swift enum"],
        notes: "コンパイラが未処理を検出。",
      },
      {
        target: "生のエラー文字列の表示",
        detect: "partial",
        autofix: "partial",
        tools: ["Lint", "スナップショット"],
        notes: "UserFacingError 層を挟む。",
      },
      {
        target: "Empty / Error のスナップショット",
        detect: "possible",
        autofix: "impossible",
        tools: ["Playwright", "XCUITest"],
        notes: "理想状態だけの回帰を防ぐ。",
      },
      {
        target: "エラー文がユーザーに理解できるか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ライティングレビュー"],
        notes: "文脈依存。",
      },
    ],
    rootCauses: [
      "0件の理由は初回・検索・権限で意味が違う。",
      "部分失敗で何を残すかは画面目的による。",
      "失敗を隠す自動修正は誤情報リスクがある。",
    ],
    realisticApproach:
      "Bool 組み合わせではなく LoadableState enum で loading / empty / error / partial を明示する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "MSW"],
      impossibleReason: "同じ空リストでも初回と検索0件で文言が変わる。",
      guardrails: [
        "route ごとに空・エラー用コンポーネントを登録する。",
        "error.tsx / loading.tsx パターンを使う。",
      ],
      codeExample: {
        language: "typescript",
        title: "LoadableState の分岐",
        source: `type LoadableState<T> =
  | { kind: "loading" }
  | { kind: "empty"; message: string }
  | { kind: "error"; title: string; retry?: () => void }
  | { kind: "partial"; data: T; warning: string }
  | { kind: "ready"; data: T };`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "Lighthouse"],
      impossibleReason: "回線不安定時の部分更新の優先度はモバイル文脈で変わる。",
      guardrails: [
        "pull-to-refresh と再試行ボタンを error に付ける。",
        "スケルトンはチラつき防止で遅延表示を検討。",
      ],
      codeExample: {
        language: "html",
        title: "aria-busy スケルトン",
        source: `<section aria-busy="true" aria-live="polite">
  <div class="skeleton skeleton-row"></div>
</section>`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["XCUITest", "SwiftUI Preview"],
      impossibleReason: "ContentUnavailableView の文言は画面目的ごとに変える必要がある。",
      guardrails: [
        "switch state で全ケースを網羅する。",
        "URLError を UserFacingError に変換する。",
      ],
      codeExample: {
        language: "swift",
        title: "OrderHistoryView switch",
        source: `switch state {
case .loading: OrderSkeletonList()
case .empty: ContentUnavailableView { Label("まだ注文はありません", systemImage: "bag") }
case .partial(let orders, let warning): /* banner + list */
case .failed(let error): /* retry */
case .loaded(let orders): OrderList(orders: orders)
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "LeakCanary 以外の UI 回帰"],
      impossibleReason: "Snackbar だけで partial を伝えるかは画面による。",
      guardrails: [
        "UiState sealed class で Loading / Empty / Error / Content を分ける。",
        "古いデータ表示時はインラインバナーを載せる。",
      ],
      codeExample: {
        language: "kotlin",
        title: "UiState",
        source: `sealed interface OrderUiState {
  data object Loading : OrderUiState
  data class Content(val orders: List<Order>, val banner: String? = null) : OrderUiState
  data class Empty(val cta: String) : OrderUiState
  data class Error(val message: String, val retry: () -> Unit) : OrderUiState
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "一覧・詳細それぞれに skeleton と empty を用意する。",
        "エラーは toast だけでなくインライン回復手段を付ける。",
      ],
      constraints: [
        "広い表で partial は列単位の失敗表示を検討する。",
      ],
      interactions: [
        "再読み込み中もボタンを busy 状態にする。",
      ],
      detectionNotes: "MSW で error / empty フィクスチャの E2E。",
      sourceIds: ["nng-heuristics", "apple-hig-alerts", "material-3-dialogs"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "初回 empty に大きな CTA を置く。",
        "オフライン error はキャッシュ partial と組み合わせる。",
      ],
      constraints: [
        "スピナーだけの loading は避け skeleton を優先。",
      ],
      interactions: [
        "タップ可能な再試行は44px以上。",
      ],
      detectionNotes: "オフライン emulation の Playwright シナリオ。",
      sourceIds: ["nng-heuristics", "material-3-dialogs", "wcag-name-role-value"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "ContentUnavailableView と redacted skeleton を使う。",
        "partial は toolbar 下バナー + リスト継続表示。",
      ],
      constraints: [
        "Pull to refresh 失敗時にリストを消さない。",
      ],
      interactions: [
        "VoiceOver で empty の actions を読めること。",
      ],
      detectionNotes: "Preview で全 enum ケースを並べる。",
      sourceIds: ["apple-hig-alerts", "nng-heuristics", "apple-hig-layout"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "SwipeRefresh と UiState を組み合わせる。",
        "Empty は illustration + CTA を検討。",
      ],
      constraints: [
        "エラー Snackbar だけで partial を誤解させない。",
      ],
      interactions: [
        "再試行の TalkBack ラベルが明確であること。",
      ],
      detectionNotes: "Compose の sealed class 網羅テスト。",
      sourceIds: ["material-3-dialogs", "android-a11y-apps", "nng-heuristics"],
    },
  },
  checklist: [
    "この画面の Loading / Empty / Error / Partial の表示が、デザインまたは実装として用意されているか。",
    "Empty と Error に、状況の説明と次に取れる行動（探す、再読み込み、条件を変える）があるか。",
    "エラー文に内部のエラーコードや英語の例外名が出ていないか。一部の取得に失敗したとき、取得済みのデータまで消えていないか。",
  ],
  relatedThemeIds: ["06", "07", "11", "17"],
  sourceIds: ["nng-heuristics", "apple-hig-alerts", "material-3-dialogs", "wcag-name-role-value"],
} satisfies CompleteTheme;