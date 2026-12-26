import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "10",
  slug: "10-mental-conceptual-model",
  status: "complete",
  category: "ia-flow",
  title: { ja: "メンタルモデルと概念モデル", en: "Mental & Conceptual Models" },
  summary:
    "ユーザーが頭の中で思い描く「こう動くはず」という理解と、システム内部の仕組みのずれが、使いにくさの大きな原因になります。実装の構造をそのまま見せた画面と、ユーザーの目的に合わせて組み直した画面を比べながら、情報設計の出発点を学びます。",
  tldr: {
    lead: "画面は、システムの仕組みではなく、ユーザーの目的と理解に合わせて組み立てる",
    body: "メンタルモデルとは、ユーザーが「この操作をすればこうなるはず」と頭の中で持っている理解です。データベースの構造や内部用語をそのまま画面に出すと、探す・読む・判断する労力が増えます。デザイナーはユーザーの理解に合う概念モデルを設計し、それを画面として見せます。",
  },
  sharedPrinciples: [
    "ラベルと分類はユーザーの用事と言葉に合わせ、内部コードや保存単位をそのまま出さない。",
    "実装モデル（DTO）と画面用の概念モデル（表示モデル）を層で分け、変換は1か所に集める。",
    "未知のステータスコードでも内部文字列が画面に漏れないよう、enum と網羅的な分岐で受ける。",
  ],
  termIds: [
    "mental-model",
    "conceptual-model",
    "implementation-model",
    "system-image",
    "gulf-of-execution",
    "task-oriented",
    "information-architecture",
  ],
  demos: [
    {
      id: "settings-model",
      title: "具体例① 設定画面（触って比較）",
      caption:
        "Before と After を切り替え、項目をタップして、ユーザーがどう受け取るかを確かめてください。",
      file: "demos/SettingsModelDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "order-goal",
      title: "具体例② 注文詳細とユーザーの目的",
      caption:
        "ユーザーのやりたいことを選び、Before と After を切り替えて、画面の項目をタップしてください。",
      file: "demos/OrderGoalDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "開発者は内部構造を知っているため、テーブル名やステータスコードを見ても意味がわかります。その知識のまま画面を作ると、ユーザーは「どこに何があるか」「この表示は何を意味するか」を推測しなければなりません。",
    cognitiveOrStructural:
      "ユーザーは過去の経験から作ったメンタルモデルを使って画面を解釈します。画面が示す仕組み（システムイメージ）がその理解と一致すれば予測は当たり、ずれていれば実行の淵と評価の淵が広がります。",
    whyItSolves:
      "ユーザーの目的と言葉に合わせて概念モデルを設計し、画面に反映すると、新しく覚えることを減らせます。目的の場所を予測でき、表示の意味を読み替えずに理解し、次の行動を選べます。",
    practicalPrinciples:
      "画面を設計する前に達成したい用事とそのときの言葉を調べ、カードソーティング等で分類を確かめます。組織の部署構造がそのままナビに現れていないかも確認します。",
  },
  engineering: {
    conclusion:
      "内部用語の露出など表層の兆候は検知できるが、理解との一致は機械には判定できない。snake_case や UNIX 時刻の検出は自動化しつつ、分類と言葉の妥当性は調査とテストに委ねる。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "画面に内部識別子（snake_case など）が出ている",
        detect: "possible",
        autofix: "impossible",
        tools: ["文字列パターン検査", "スナップショットテスト"],
        notes: "ユーザー向けコピーから実装名を拾える。",
      },
      {
        target: "UNIX 時刻やバイト数など生の値の表示",
        detect: "partial",
        autofix: "partial",
        tools: ["Lint", "フォーマッタ規約"],
        notes: "数値パターンは検出できるが文脈判断は人間が必要。",
      },
      {
        target: "未知のステータスコードがそのまま表示される",
        detect: "possible",
        autofix: "partial",
        tools: ["型付き enum", "網羅的 switch の Lint"],
        notes: "default 節の有無は静的解析できる。",
      },
      {
        target: "ラベルがユーザーの言葉になっているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザーインタビュー", "用語調査"],
        notes: "正解は文脈と利用者層に依存する。",
      },
      {
        target: "分類がユーザーの目的に合うか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["カードソーティング", "ツリーテスト"],
        notes: "IA の妥当性は行動データと併用する。",
      },
    ],
    rootCauses: [
      "メンタルモデルはコードの外にある。経験・文化・直前の操作で変わり、画面構造だけでは読み取れない。",
      "正解が一つではない。初心者と熟練者、業務ユーザーと一般ユーザーで自然な分類が異なる。",
      "意味の対応づけが必要。内部状態をユーザー向けの言葉に直す解釈は、単純な置換では決まらない。",
    ],
    realisticApproach:
      "DTO を画面で直接表示せず、ユーザー向け表示モデルへ変換する層を1か所に置く。内部コードは enum で受け、未知の値でも内部文字列が漏れないようにする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["ESLint", "Playwright", "axe-core"],
      impossibleReason: "ラベルがユーザーの用事に合うかは DOM だけでは決まらない。",
      guardrails: [
        "API レスポンスのキー名をそのまま見出しにしない。",
        "日付・通貨・容量は Intl とフォーマッタでロケール表示する。",
      ],
      codeExample: {
        language: "typescript",
        title: "Web で DTO を表示モデルに変換する",
        source: `type SettingsDto = { notification_flags: number; plan_tier: string; renewal_epoch: number };

function toViewModel(dto: SettingsDto): { sections: { title: string; rows: { label: string; value: string }[] }[] } {
  return {
    sections: [
      {
        title: "プラン",
        rows: [
          { label: "現在のプラン", value: formatPlan(dto.plan_tier) },
          { label: "次回の更新日", value: formatDate(dto.renewal_epoch) },
        ],
      },
    ],
  };
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["ESLint", "Playwright 390px"],
      impossibleReason: "モバイルでも分類の正しさは利用文脈に依存する。",
      guardrails: [
        "設定一覧はタスク単位のセクション見出しで区切る。",
        "タップ項目のラベルは verb + 対象の日常語にする。",
      ],
      codeExample: {
        language: "javascript",
        title: "レスポンスを画面用オブジェクトにマップする",
        source: `export function orderSummary(dto) {
  return {
    title: formatOrderDate(dto.ordered_at),
    deliveryLabel: mapFulfillment(dto.fulfillment_state),
    arrivalText: formatDate(dto.estimated_arrival),
    actions: [{ id: "reorder", label: "もう一度買う" }],
  };
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "XCUITest"],
      impossibleReason:
        "View が DTO を直接 bind していないかは型では意味の一致までは保証できない。",
      guardrails: [
        "View は表示モデルだけを受け取り、Decodable DTO を Text に渡さない。",
        "未知コードは内部文字列ではなくユーザ向けフォールバックを出す。",
      ],
      codeExample: {
        language: "swift",
        title: "実装モデルから概念モデルへの変換を集約する",
        source: `struct OrderDTO: Decodable {
    let fulfillmentState: String
    let returnWindowEnd: Int
}

struct OrderSummary {
    enum Delivery: String { case preparing = "準備中", shipped = "配送センターから出荷済み" }
    let delivery: Delivery
    let returnDeadlineText: String
}

extension OrderSummary {
    init(dto: OrderDTO, now: Date = .now) {
        switch dto.fulfillmentState {
        case "PREPARING": delivery = .preparing
        case "SHIPPED_1", "SHIPPED_2": delivery = .shipped
        default: delivery = .preparing
        }
        returnDeadlineText = Date(timeIntervalSince1970: TimeInterval(dto.returnWindowEnd)).formatted()
    }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["detekt", "Compose UI Test"],
      impossibleReason: "表示文字列がユーザーの言葉かはリソースとドメイン知識が必要。",
      guardrails: [
        "UiState はユーザー向け String を保持し、生の API 値を Composable に渡さない。",
        " sealed class で状態を表し、when で網羅して未知値の漏洩を防ぐ。",
      ],
      codeExample: {
        language: "kotlin",
        title: "ViewModel で API モデルを UiState に変換する",
        source: `data class OrderUiState(
    val headline: String,
    val deliveryLine: String,
    val canReturn: Boolean,
)

fun OrderDto.toUiState(clock: Clock): OrderUiState = OrderUiState(
    headline = orderDate.formatLocalized(),
    deliveryLine = fulfillment.toUserLabel(),
    canReturn = clock.now() <= returnDeadline,
)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "設定や管理画面でも、部署やテーブル構造ではなくユーザーの用事でグループ化する。",
        "状態コードは人が読めるラベルとツールチップの補足に分離する。",
      ],
      constraints: [
        "広い画面ほど内部フィールドを並べやすい。列の意味をユーザー語に直す。",
        "キーボード操作でもラベルだけで目的が分かること。",
      ],
      interactions: [
        "リンクとボタンのラベルは達成したい結果を動詞で示す。",
        "エラーは内部 exception 名ではなく回復行動を示す。",
      ],
      detectionNotes:
        "ESLint で API キーの直書き表示を禁じ、Playwright で表示文字列をスナップショットする。",
      sourceIds: ["nng-mental-models", "nng-heuristics", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "長い設定一覧はタスク単位に折りたたみ、見出しで現在地を示す。",
        "数値は端末のロケールで整形し、生の ID を並べない。",
      ],
      constraints: [
        "狭い幅では内部名が折り返してさらに読めなくなる。",
        "タップ領域は十分に保ちつつ、ラベルは一文で意味が完結すること。",
      ],
      interactions: [
        "次のアクションは画面下部の主ボタンに、目的動詞で書く。",
        "通知やプラン変更などはユーザーの期待する語彙でまとめる。",
      ],
      detectionNotes: "390px 幅の E2E で snake_case や epoch 数値の露出を grep する。",
      sourceIds: ["nng-mental-models", "material-3", "wcag-name-role-value"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "Form の Section ヘッダはユーザーのメンタルモデルに沿ったカテゴリ名にする。",
        "SF Symbols だけで意味を伝えず、accessibilityLabel は日常語で書く。",
      ],
      constraints: [
        "Settings 風 UI でも Cupertino の慣習に沿いつつ、中身の分類は調査で決める。",
        "Dynamic Type でも内部名が長いと崩れる。短いユーザー語にする。",
      ],
      interactions: [
        "ナビゲーションタイトルは注文日やプラン名などユーザが認識する識別子にする。",
        "確認ダイアログの文はシステム状態名ではなく結果を説明する。",
      ],
      detectionNotes: "XCUITest の accessibilityLabel 文字列に内部キーが含まれないか検査する。",
      sourceIds: ["apple-hig", "nng-mental-models", "apple-hig-layout"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "設定画面は Preference のグループで用事単位にまとめる。",
        "ステータスは Material の補助テキストとアイコンで、コード値を出さない。",
      ],
      constraints: [
        "一覧が長いほど IA のずれが目立つ。検索と分類をセットで設計する。",
        "トークンや ID を開発者向けに出すデバッグ画面は本番 UI と分離する。",
      ],
      interactions: [
        "TalkBack では読み上げ順が論理的なタスクの流れになること。",
        "破壊的操作のラベルは結果が想像できる日常語にする。",
      ],
      detectionNotes:
        "Compose UI Test で表示テキストに SCREAMING_SNAKE や snake_case がないか確認する。",
      sourceIds: ["material-3", "nng-mental-models", "android-a11y-apps"],
    },
  },
  checklist: [
    "ラベルや見出しに、テーブル名・フィールド名・ステータスコードなど内部の用語が出ていないか。",
    "項目のまとまりや並びが、データの保存単位ではなくユーザーがやりたい用事の単位になっているか。",
    "日付・容量・状態がユーザーがそのまま判断できる言葉と単位で表示され、目的に直結する次の操作があるか。",
  ],
  relatedThemeIds: ["08", "11", "14", "18"],
  sourceIds: ["nng-mental-models", "nng-heuristics", "apple-hig", "material-3"],
} satisfies CompleteTheme;
