import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "22",
  slug: "22-tradeoff-alignment",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "トレードオフの言語化と合意形成", en: "Tradeoff Alignment" },
  summary:
    "デザイン・ディシジョン・レコード（DDR）で得るもの・捨てるもの・一方通行か・撤回条件を構造化し、HiPPO 的な主観バトルを再現可能な合意に変える。",
  tldr: {
    lead: "「どちらが正しい」ではなく「何を犠牲にして何を取るか」を記録する",
    body: "DDR は選択肢・制約・トレードオフ・計測・撤回条件を一枚にまとめます。一方通行の決定（one-way door）はより厳しい証拠と reversal criteria を要求します。",
  },
  sharedPrinciples: [
    "会議の結論だけでなく、採用しなかった案と捨てた理由を必ず残す。",
    "一方通行の決定は実験・ユーザーテスト・ガードレール指標をセットにする。",
    "決定者の肩書きではなく、証拠と撤回条件で合意の耐久性を測る。",
    "DDR は置きっぱなしにせず、しきい値トリガーで見直し日をカレンダーに入れる。",
  ],
  termIds: [
    "design-decision-record",
    "design-tradeoff",
    "hippo",
    "one-way-door",
    "reversal-criteria",
  ],
  demos: [
    {
      id: "tradeoff-ddr",
      title: "具体例：合意形成の Before / After",
      caption:
        "主観バトルと DDR による構造化を切り替え、得る／捨てる／撤回条件の書き方の差を確認できます。",
      file: "demos/TradeoffDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "デザインレビューが好みの論争に終始すると、同じ議論が毎スプリント繰り返され、一方通行の情報設計変更が後から巻き戻せなくなります。",
    cognitiveOrStructural:
      "人は損失回避と近因効果で「今見えている不満」に過反応します。構造化されたトレードオフ表は感情を一旦言語化し、比較可能にします。",
    whyItSolves:
      "DDR はステークホルダーが同じ事実表を見ながら、捨てるコストと得る価値を明示した上で署名できます。撤回条件があれば HiPPO でも accountable になります。",
    practicalPrinciples:
      "争点ごとに DDR を分け、2〜3案を並べてから1案に絞ります。一方通行ならユーザーテストまたは実験を先に走らせます。",
  },
  engineering: {
    conclusion:
      "ADR/DDR テンプレの存在やリンクはリポジトリで検査できるが、トレードオフの妥当性と撤回しきい値は人間の合意が必要。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "破壊的 UI 変更 PR への DDR リンク",
        detect: "partial",
        autofix: "impossible",
        tools: ["PR テンプレ", "Danger", "CODEOWNERS"],
        notes: "有無は強制できるが中身は未検証。",
      },
      {
        target: "feature flag による reversible 実装",
        detect: "possible",
        autofix: "partial",
        tools: ["静的解析", "LaunchDarkly ルール"],
        notes: "フラグ無し一方通行は検知しやすい。",
      },
      {
        target: "撤回条件に対応する Metric アラート",
        detect: "partial",
        autofix: "impossible",
        tools: ["監視ダッシュボード", "SLO"],
        notes: "閾値は DDR と手動同期。",
      },
      {
        target: "捨てた案の記録の有無",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ファシリテーション", "DDR レビュー"],
        notes: "文章品質は自動判定不能。",
      },
    ],
    rootCauses: [
      "「CEO がこれが好き」で一方通行のナビ変更が即 merge される。",
      "トレードオフを書かずにコンフリクト解決だけでマージし、文脈が失われる。",
      "撤回条件が曖昧で、指標悪化後も DDR が更新されない。",
    ],
    realisticApproach:
      "一方通行ラベル付き PR には DDR を必須にし、flag で reversible リリース、撤回条件はアラート ID と紐づける。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["GitHub PR", "Docs in repo", "Feature flags"],
      impossibleReason: "情報設計変更が業務フローに合うかはドメイン合意。",
      guardrails: [
        "ナビ構造変更は DDR と計測計画を同じ PR に含める。",
        "キーボード導線を捨てる場合は a11y 影響をトレードオフ表に書く。",
      ],
      codeExample: {
        language: "typescript",
        title: "フラグで reversible デプロイ",
        source: `if (flags.newCheckoutNav) {
  return <CheckoutNavV2 />;
}
return <CheckoutNavV1 />;`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Remote config", "A/B プラットフォーム"],
      impossibleReason: "片手優先レイアウトを捨てる判断はユーザー証拠が必要。",
      guardrails: [
        "ボトムシート vs フルページは DDR で得る操作速度を定義。",
        "撤回条件にモバイル離脱率を必ず入れる。",
      ],
      codeExample: {
        language: "html",
        title: "DDR 参照をコミットメッセージに",
        source: `<!-- DDR: docs/decisions/2024-09-thumb-zone-sheet.md -->
<dialog id="confirm" class="sheet">`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["TestFlight 段階配信", "Xcode 設定ドキュメント"],
      impossibleReason: "HIG から外れる一方通行 UI は審査と学習コストのトレードオフ。",
      guardrails: [
        "Tab 構造変更は App Store レビュー文脈を DDR に書く。",
        "一方通行なら最低1コホートの TestFlight 証拠を添付。",
      ],
      codeExample: {
        language: "swift",
        title: "機能フラグで rollback 可能に",
        source: `@AppStorage("useLegacyNav") private var useLegacyNav = true`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Play 段階的ロールアウト", "Firebase Remote Config"],
      impossibleReason: "Material パターン逸脱の長期コストは定量化が難しい。",
      guardrails: [
        "Navigation graph 変更は DDR に戻るスタック影響を書く。",
        "reversal criteria に Play Vitals と task 成功率を紐づけ。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Remote Config で UI 分岐",
        source: `val navVersion = remoteConfig.getString("nav_version")
if (navVersion == "v2") NavHostV2() else NavHostV1()`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "密度 vs 余白のトレードオフはタスク時間で比較する。",
        "アクセシビリティを犠牲にする案は一方通行扱いにする。",
      ],
      constraints: [
        "多カラム案は reflow 要件とセットで DDR に書く。",
        "ショートカット喪失は power user コホルトで検証。",
      ],
      interactions: [
        "hover 依存を捨てるならキーボード代替を同時リリース。",
        "破壊的 URL 変更はリダイレクト期間を撤回条件に。",
      ],
      detectionNotes: "PR ラベル one-way-door と DDR パスの有無を CI で確認する。",
      sourceIds: ["nng-heuristics", "google-heart-framework"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "親指ゾーンを捨てて情報量を取る場合は誤タップ率を書く。",
        "PWA とネイティブの能力差はトレードオフ表に明示。",
      ],
      constraints: [
        "片手前提を捨てる決定は reversal criteria 必須。",
        "フッター CTA 固定はビューポート変化とセットで評価。",
      ],
      interactions: [
        "スワイプジェスチャ追加は学習コストとヒント文言をトレードオフに。",
        "軽量版 UI は機能欠落を DDR に列挙。",
      ],
      detectionNotes: "390px 実験の guardrail と DDR の撤回閾値が一致しているかレビューする。",
      sourceIds: ["nng-usability-testing", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "シート vs push は one-way door になりやすい。",
        "カスタムタブはブランドと学習コストのトレードオフ。",
      ],
      constraints: [
        "Human Interface Guidelines 逸脱は審査リスクを DDR に。",
        "Face ID フロー変更はサポート問い合わせを指標に。",
      ],
      interactions: [
        "戻るスワイプ無効化は一方通行として扱う。",
        "Large Title 廃止は既存ユーザーの混乱を reversal で監視。",
      ],
      detectionNotes: "TestFlight メモと DDR の decision 日付を突合する。",
      sourceIds: ["apple-hig", "google-heart-framework"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Bottom bar vs rail は画面幅と one-handed のトレードオフ。",
        "カスタム戻るはシステム期待との衝突を書く。",
      ],
      constraints: [
        "ジェスチャーナビ環境では edge swipe と FAB の競合を DDR に。",
        "動的色はブランド vs 可読性のトレードオフ。",
      ],
      interactions: [
        "Up vs Back の挙動変更は task 成功率で検証。",
        "通知チャネル統合は opt-out を撤回条件に。",
      ],
      detectionNotes: "段階的ロールアウト率と DDR の expected impact を週次で照合する。",
      sourceIds: ["material-3", "nng-heuristics"],
    },
  },
  checklist: [
    "争点ごとに採用案・不採用案・捨てた価値が DDR に書かれているか。",
    "一方通行の変更に撤回条件と担当・見直し日があるか。",
    "会議の最高職だけでなく、証拠（テスト・指標）へのリンクがあるか。",
  ],
  relatedThemeIds: ["19", "20", "21", "23"],
  sourceIds: ["nng-heuristics", "google-heart-framework", "nng-usability-testing"],
} satisfies CompleteTheme;
