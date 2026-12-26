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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright trace", "Hotjar", "FullStory"],
      impossibleReason: "画面共有中の迷いの理由は発話と文脈がないと特定できない。",
      guardrails: [
        "テスト用ビルドに feature flag で素の UI を出す。",
        "コンソールエラーとネットワーク失敗をセッションに紐づけて記録する。",
      ],
      codeExample: {
        language: "typescript",
        title: "タスク完了イベントを定義する",
        source: `analytics.track("task_complete", {
  taskId: "change-shipping-address",
  success: true,
  durationMs: Date.now() - taskStartedAt,
});`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["リモート moderated テスト", "390px 録画"],
      impossibleReason: "親指の届きや片手操作は実機観察が必要。",
      guardrails: [
        "参加者自身の端末または代表デバイスを指定する。",
        "ソフトキーボード出現でタスク欄が隠れないか観察票に含める。",
      ],
      codeExample: {
        language: "html",
        title: "テスト中の進捗を aria-live で追跡",
        source: `<div aria-live="polite" id="task-status">ステップ 1 / 3 を実施中</div>`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["TestFlight", "画面収録", "XCUITest 参考導線"],
      impossibleReason: "ジェスチャー慣習と VoiceOver 利用は個人差が大きい。",
      guardrails: [
        "システムの画面収録 ON を案内し同意を取る。",
        "戻るスワイプとモーダル dismiss の混乱をメモ項目にする。",
      ],
      codeExample: {
        language: "swift",
        title: "デバッグビルドだけ詳細ログ",
        source: `#if DEBUG
Logger.usability.info("task_step", step: currentStep.label)
#endif`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Firebase Test Lab 録画", "内部テストトラック"],
      impossibleReason: "戻るキーと Up ナビの期待は観察が必要。",
      guardrails: [
        "TalkBack ユーザー向けに別コホートを設ける。",
        "Snackbar とシステムバーの干渉を観察チェックに含める。",
      ],
      codeExample: {
        language: "kotlin",
        title: "タスクステップの計測",
        source: `analytics.logEvent("usability_task_step") {
  param("step", stepId)
  param("elapsed_ms", elapsed)
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "キーボードのみでもタスク完遂経路をテストする。",
        "観察者は画面共有の遅延を考慮し、参加者の発話を優先する。",
      ],
      constraints: [
        "ブラウザズーム 200% でもタスク文が読めること。",
        "複数タブが絡むタスクは別セッションに分ける。",
      ],
      interactions: [
        "ホバー頼みの補足はタスク失敗として記録する。",
        "フォームは途中保存可能か観察する。",
      ],
      detectionNotes: "Playwright でタスク手順の自動リハーサルと、本番ログの funnels を突合する。",
      sourceIds: ["nng-usability-testing", "nng-five-users", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "縦向き・片手を前提にタスク文を自然な言葉で書く。",
        "誤タップ後の回復までをタスク成功条件に含める。",
      ],
      constraints: [
        "アドレスバー表示で CTA が隠れないか録画で確認。",
        "3G 相当の遅延を再現するオプションを検討。",
      ],
      interactions: [
        "タップ後のフィードバック待ちを沈黙で観察する。",
        "確認シートの dismiss を誤操作と記録。",
      ],
      detectionNotes: "390px 録画と rage click ログを time-on-task と併読する。",
      sourceIds: ["nng-usability-testing", "nng-five-users", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "HIG に沿う戻る・シートを壊すタスク文を避ける。",
        "Dynamic Type 最大でもタスクが読める。",
      ],
      constraints: [
        "FaceTime / Zoom 共有時のフレームレートで操作が見えること。",
        "VoiceOver コホートは別シナリオ。",
      ],
      interactions: [
        "スワイプ戻るとデータ損失するか発話で確認。",
        "ローディング中に二重タップしないか観察。",
      ],
      detectionNotes: "TestFlight ビルドと XCUITest のハッピーパスを観察票と照合する。",
      sourceIds: ["nng-usability-testing", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material の戻る・Up の期待に沿ったタスクを書く。",
        "TalkBack でタスク文が最初に読める。",
      ],
      constraints: [
        "ジェスチャーナビと 3 ボタンナビ両方の参加者を確保。",
        "権限ダイアログがタスクを途中割り込みしない設計。",
      ],
      interactions: [
        "戻るキーで意図せず離脱しないか観察。",
        "Snackbar のアクションがタスク次ステップと競合しない。",
      ],
      detectionNotes: "内部トラック配布と Compose UI Test のステップラベルを観察メモと突合する。",
      sourceIds: ["nng-usability-testing", "material-3"],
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
