import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "21",
  slug: "21-heart-metrics",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "プロダクト指標とUXの接続", en: "HEART Framework" },
  summary:
    "Google HEART と Goal→Signal→Metric（GSM）で体験目標を測定可能な指標に落とし、ガードレールで虚栄指標と UX 毀損を同時に防ぐ。",
  tldr: {
    lead: "指標は数字のためではなく、ユーザー価値の代理変数として選ぶ",
    body: "HEART（Happiness・Engagement・Adoption・Retention・Task success）は体験の幅を抜け漏れなく揃えます。GSM で仮説を明示し、CTR 単独追いやグッドハート現象をガードレールで抑えます。",
  },
  sharedPrinciples: [
    "North Star の前に、そのプロダクトフェーズで本当に動かしたい HEART 軸を1〜2本に絞る。",
    "すべての改善案に「どの Signal が動く想定か」を書かせる。",
    "クリック率や滞在時間だけを追うときは離脱率・満足度・タスク成功率をガードレールに置く。",
    "指標定義はダッシュボードより先に文書化し、分母・除外条件を固定する。",
  ],
  termIds: [
    "heart-framework",
    "gsm-process",
    "guardrail-metrics",
    "vanity-metrics",
    "goodharts-law",
  ],
  demos: [
    {
      id: "heart-metrics",
      title: "具体例：指標設計の Before / After",
      caption:
        "PV・CTR 単独追いと HEART + ガードレールを切り替え、指標のバランスの差を確認できます。",
      file: "demos/HeartMetricsDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "成功指標がダッシュボードに載っているものに引きずられると、モーダル乱発や暗いパターンで数字だけ上がり、長期の信頼とタスク成功率が落ちます。",
    cognitiveOrStructural:
      "グッドハートの法則どおり、測った瞬間から行動が指標へ最適化されます。複数軸とガードレールがなければ、組織は単一の見えやすい数字へ収束します。",
    whyItSolves:
      "HEART は体験の抜けを防ぎ、GSM は「なぜその Metric か」を共有知識化します。ガードレールは最適化の副作用を早期に赤信号にします。",
    practicalPrinciples:
      "四半期ごとに Goal→Signal→Metric を一枚にまとめ、実験は主指標＋ガードレールの同時監視で出す。",
  },
  engineering: {
    conclusion:
      "イベント計測とダッシュボードは自動化できるが、何を Happiness とみなすか・タスク成功の定義はプロダクト文脈の合意が必要。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "必須ビジネスイベントの欠落",
        detect: "possible",
        autofix: "partial",
        tools: ["スキーマレジストリ", "CI でのイベント定義テスト"],
        notes: "命名と必須プロパティは静的に縛れる。",
      },
      {
        target: "実験時のガードレール指標の同時監視",
        detect: "partial",
        autofix: "impossible",
        tools: ["Experiment プラットフォーム", "アラート閾値"],
        notes: "閾値設定は人間の判断。",
      },
      {
        target: "虚栄指標のみを KPI にしているダッシュボード",
        detect: "impossible",
        autofix: "impossible",
        tools: ["指標設計レビュー", "HEART ワークショップ"],
        notes: "数字の善し悪しは文脈依存。",
      },
      {
        target: "タスク成功率の分母定義のブレ",
        detect: "partial",
        autofix: "partial",
        tools: ["Metric 仕様書", "dbt テスト"],
        notes: "SQL の分母はコードレビューで揃えられる。",
      },
    ],
    rootCauses: [
      "マーケティング指標とプロダクト指標が同じ画面に並び、CTR が最も操作しやすいため選ばれる。",
      "タスク成功をログの完了イベントだけで定義し、誤操作完了が成功にカウントされる。",
      "ガードレールがアラート疲れで無視され、グッドハート最適化が常態化する。",
    ],
    realisticApproach:
      "GSM テンプレを PR と実験設計に必須化し、計測パイプラインはスキーマで検証、指標の意味は四半期レビューで更新する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Segment", "Amplitude", "dbt"],
      impossibleReason: "満足度サーベイのタイミングと Task success の定義は UX 判断。",
      guardrails: [
        "主 CTA 改変時は task_complete と rage_click を同時ダッシュボード化。",
        "ページ滞在時間を単独 KPI にしないポリシーをドキュメント化。",
      ],
      codeExample: {
        language: "typescript",
        title: "タスク成功とガードレールを同時送信",
        source: `track("checkout_task_success", { variant, durationMs });
track("guardrail_error_rate", { window: "1h", rate });`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Firebase Analytics", "Speed insights"],
      impossibleReason: "片手操作での Engagement 定義はコホートごとに異なる。",
      guardrails: [
        "離脱ステップを HEART の Task と Retention にマッピング。",
        "インタースティシャル追加時は Adoption と Happiness を必ず見る。",
      ],
      codeExample: {
        language: "javascript",
        title: "離脱前の最後の意味のあるイベント",
        source: `sendBeacon("/metrics", JSON.stringify({
  event: "task_abandon",
  lastStep: "confirm_address",
}));`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["MetricKit", "App Analytics", "OSLog 集約"],
      impossibleReason: "App Store レビュー感情と in-app 満足度は別チャネル。",
      guardrails: [
        "クラッシュ率を Retention のガードレールに常時表示。",
        "Paywall 変更は Adoption と Task success を週次で見る。",
      ],
      codeExample: {
        language: "swift",
        title: "構造化ログで Signal を揃える",
        source: `logger.log(level: .info, "task_success", metadata: [
  "task_id": .string(taskId),
  "variant": .string(variant),
])`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Firebase", "Play Vitals"],
      impossibleReason: "デバイス断片化下での Task 定義は代表端末セットが必要。",
      guardrails: [
        "ANR 率を Engagement のガードレールに含める。",
        "通知許可プロンプトは Adoption と Happiness を分けて測る。",
      ],
      codeExample: {
        language: "kotlin",
        title: "GSM で名前を揃えたイベント",
        source: `analytics.logEvent("onboarding_task_success") {
  param("signal", "task_complete")
  param("gsm_goal", "adoption")
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "キーボード完了率も Task success に含める。",
        "A/B は主指標＋ガードレールの停止規則を事前に書く。",
      ],
      constraints: [
        "サーベイはタスク直後ではなく余韻のあるタイミングで。",
        " bots トラフィックを分母から除外。",
      ],
      interactions: [
        "モーダル追加は Engagement と Happiness を同時レビュー。",
        "エラー率上昇で実験を止める。",
      ],
      detectionNotes: "イベント欠落を CI で検知し、ダッシュボードは HEART 軸タブで閲覧する。",
      sourceIds: ["google-heart-framework", "nng-heuristics"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "スクロール深度だけで Engagement を判断しない。",
        "片手タップ失敗は Task success のガードレールに含める。",
      ],
      constraints: [
        "低速回線コホートを Retention 分析から切らない。",
        "PWA とブラウザを分けて Adoption を見る。",
      ],
      interactions: [
        "バナー CTR 向上と離脱率悪化のトレードオフを可視化。",
        "レイジタップを guardrail に。",
      ],
      detectionNotes: "390px コホートで task 指標と rage イベントを突合する。",
      sourceIds: ["google-heart-framework", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "App 内評価プロンプトは Happiness と Retention を同時に見る。",
        "ウィジェット利用は Adoption の Signal。",
      ],
      constraints: [
        "ATT 後のコホートで Adoption を再定義。",
        "オフライン完了を Task success から漏らさない。",
      ],
      interactions: [
        "シート乱発は Engagement だけ上げる罠をガードレールで止める。",
        "クラッシュ直後のセッションを除外。",
      ],
      detectionNotes: "MetricKit とカスタムイベントの task_id を突合する。",
      sourceIds: ["google-heart-framework", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Play レビュー星は Happiness、DAU は Engagement と役割分担。",
        "インストール後初回タスクを Adoption。",
      ],
      constraints: [
        "GMS 非搭載端末を Adoption 分母から分けて報告。",
        "バックグラウンド制限で Task が失敗しない定義。",
      ],
      interactions: [
        "プッシュ頻度変更は Retention と opt-out を監視。",
        "ダークパターン疑いは Happiness を即確認。",
      ],
      detectionNotes: "Play Vitals と in-app task イベントを同じダッシュボードに並べる。",
      sourceIds: ["google-heart-framework", "material-3"],
    },
  },
  checklist: [
    "今四半期の Goal に対応する Signal と Metric が GSM で一枚に書かれているか。",
    "CTR や PV だけが表彰されていないか、Task success と満足度が並んでいるか。",
    "実験・リリースごとにガードレールの閾値と停止条件が定義されているか。",
  ],
  relatedThemeIds: ["20", "22", "24"],
  sourceIds: ["google-heart-framework", "nng-heuristics", "nng-usability-testing"],
} satisfies CompleteTheme;
