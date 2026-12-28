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
    "今四半期の Goal に対応する Signal と Metric が GSM で一枚に書かれているか。",
    "CTR や PV だけが表彰されていないか、Task success と満足度が並んでいるか。",
    "実験・リリースごとにガードレールの閾値と停止条件が定義されているか。",
  ],
  relatedThemeIds: ["20", "22", "24"],
  sourceIds: ["google-heart-framework", "nng-heuristics", "nng-usability-testing"],
} satisfies CompleteTheme;
