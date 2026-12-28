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
    "争点ごとに採用案・不採用案・捨てた価値が DDR に書かれているか。",
    "一方通行の変更に撤回条件と担当・見直し日があるか。",
    "会議の最高職だけでなく、証拠（テスト・指標）へのリンクがあるか。",
  ],
  relatedThemeIds: ["19", "20", "21", "23"],
  sourceIds: ["nng-heuristics", "google-heart-framework", "nng-usability-testing"],
} satisfies CompleteTheme;
