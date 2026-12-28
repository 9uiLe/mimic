import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "20",
  slug: "20-usability-testing",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "ユーザビリティテストの設計と観察", en: "Usability Testing" },
  summary:
    "非誘導のシナリオタスクとシンクアラウド観察で、作り手の思い込みとユーザーのメンタルモデルのズレを定性的に見つける手法。",
  tldr: {
    lead: "教え込まず、達成できたか・どこで詰まったかを観察する",
    body: "ユーザビリティテストは少数参加者でもパターンが出る行動観察です。誘導質問や正解の指示を避け、タスク成功率・所要時間・発話から修正仮説を立てます。",
  },
  sharedPrinciples: [
    "参加者には「正解を当ててほしいのではなく、普通に使ってほしい」と伝える。",
    "観察者は黙ってメモし、詰まったらシンクアラウドを促すだけにする。",
    "5人前後で反復パターンが見えたら深追いより修正サイクルに入る。",
    "定量ログだけでは拾えない誤解語彙は、発話と画面録画で証拠化する。",
  ],
  termIds: [
    "usability-testing",
    "think-aloud",
    "leading-question",
    "time-on-task",
    "five-user-rule",
  ],
  demos: [
    {
      id: "usability-test",
      title: "具体例：テスト設計の Before / After",
      caption: "誘導尋問とシナリオ観察を切り替え、タスク票・観察ログの書き方の差を確認できます。",
      file: "demos/UsabilityTestDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "社内デモやヒューリスティックだけでは、作り手が当たり前と思うラベルや並びが初見ユーザーには伝わらず、リリース後の離脱や問い合わせに繋がります。",
    cognitiveOrStructural:
      "ユーザーは説明書を読まず探索的に操作します。シンクアラウドは作業記憶に溜まる混乱を外に出させ、観察者がメンタルモデルのズレを追跡できます。",
    whyItSolves:
      "実際のタスク文脈で行動を記録すると、「どこで止まったか」「何と勘違いしたか」が共有言語になり、優先度付きの改善 backlog ができます。",
    practicalPrinciples:
      "代表タスクを1セッション3〜5本に絞り、成功基準と所要時間を事前定義します。司会は誘導質問を避け、沈黙を恐れず待ちます。",
  },
  engineering: {
    conclusion:
      "タスク成功率や time-on-task は計測・ログ化できるが、誤解の原因や適切なシナリオ設計は人間の観察とファシリテーションが必要。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "本番フローのタスク完了・離脱イベント",
        detect: "possible",
        autofix: "impossible",
        tools: ["Analytics", "Product telemetry", "ファネル定義"],
        notes: "どこで落ちたかは数字で追える。",
      },
      {
        target: "セッション録画の同意と個人情報マスキング",
        detect: "partial",
        autofix: "partial",
        tools: ["録画ツール設定", "PII スキャン"],
        notes: "手順はチェックリスト化できる。",
      },
      {
        target: "司会台本の誘導質問・ヒント過多",
        detect: "impossible",
        autofix: "impossible",
        tools: ["テスト設計レビュー", "パイロット観察"],
        notes: "言い回しの妥当性は自動判定不能。",
      },
      {
        target: "タスク文と UI ラベルの齟齬",
        detect: "partial",
        autofix: "impossible",
        tools: ["ヒューリスティック評価", "コピーレビュー"],
        notes: "用語一致は静的に一部検査可能。",
      },
    ],
    rootCauses: [
      "「このボタンを押して」と正解を教えると、本来の発見性問題が隠れる。",
      "社内用語のタスク文が参加者の生活語とずれ、失敗が製品ではなく設計ミスと誤判定される。",
      "参加者数が少ないことを理由に、再現性のあるパターンを統計的に扱わない。",
    ],
    realisticApproach:
      "本番でタスク完了率を計測し、定期的に moderated テストで発話と録画を取り、誘導の有無をレビューする。",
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
    "タスク文が誘導せず、現実の動機と成功基準が書かれているか。",
    "司会者が「ここを押して」など正解を言わない運用になっているか。",
    "5人前後で同種の失敗が繰り返されたら修正に入るルールがあるか。",
  ],
  relatedThemeIds: ["19", "21", "22"],
  sourceIds: ["nng-usability-testing", "nng-five-users", "nng-heuristics"],
} satisfies CompleteTheme;
