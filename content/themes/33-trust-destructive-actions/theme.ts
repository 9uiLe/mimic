import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "33",
  slug: "33-trust-destructive-actions",
  status: "complete",
  category: "research-strategy-ai",
  title: {
    ja: "信頼と安全のUI",
    en: "Trust & Destructive Actions",
  },
  summary:
    "元に戻せる操作と戻せない操作で確認の強さを変え、権限やデータの扱いを正直に説明して、安心して使える UI を設計する方法を学びます。",
  tldr: {
    lead: "確認の強さは、操作の重大さと「元に戻せるか」に比例させる",
    body: "元に戻せる操作に毎回確認を出すと、利用者は確認を読まずに押す癖がつきます。その癖は本当に危険な操作の確認まで無力化します。戻せる操作はすぐ実行して取り消せるようにし、戻せない操作には失うものの説明と意図を確かめる一手間を置きます。",
  },
  sharedPrinciples: [
    "元に戻せる操作は確認の代わりに Undo を用意し、日常の流れを止めない。",
    "元に戻せない操作では、影響範囲と別途必要な手続きを実行前に具体的に示す。",
    "権限やデータ利用は、OS ダイアログの直前に何のためかを正直に説明する。",
    "説明と実際の挙動を一致させ、信頼を積み上げる。",
  ],
  termIds: [
    "destructive-action",
    "undo-reversibility",
    "confirmation-fatigue",
    "proportional-friction",
    "permission-priming",
    "privacy-by-design",
    "trust-calibration",
  ],
  demos: [
    {
      id: "trust-destructive",
      title: "具体例：アーカイブとアカウント削除の Before / After",
      caption:
        "戻せるアーカイブと戻せないアカウント削除を切り替え、確認の過剰さと不足を Before / After で比べられます。",
      file: "demos/TrustDestructiveDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "削除をすぐ実行すると誤タップでデータを失います。逆にすべての操作に確認を出すと作業が遅くなり、確認を読まず押す習慣が生まれます。どちらも信頼を損ないます。",
    cognitiveOrStructural:
      "同じ刺激が続くと反応は弱まります。軽い操作でも毎回「よろしいですか？」と聞かれると、重大な操作の確認まで同じ調子で流されます。",
    whyItSolves:
      "Undo は流れを止めずに失敗を回復させます。戻せない操作では失うものを示し、再入力などの一手間で意図しない実行を防ぎます。確認が珍しいほど読まれます。",
    practicalPrinciples:
      "操作ごとに戻せるか・影響範囲・回復手段を表にします。権限は何を・なぜ・どこまで使うかを求める直前に短く伝えます。",
  },
  engineering: {
    conclusion:
      "destructive ロールや確認の有無は検査できるが、操作の重大さそのものは自動では決められない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "削除ボタンに destructive の役割があるか",
        detect: "possible",
        autofix: "partial",
        tools: ["静的解析", "コンポーネントカタログ"],
        notes: "Web の type=button と role、iOS の Button role を確認。",
      },
      {
        target: "アカウント削除の導線が存在するか",
        detect: "possible",
        autofix: "impossible",
        tools: ["E2E シナリオ", "ストア審査チェックリスト"],
        notes: "導線の有無は分かる。文言の適切さは別途。",
      },
      {
        target: "元に戻せる操作に Undo があるか",
        detect: "partial",
        autofix: "impossible",
        tools: ["UI テスト", "スナックバー検査"],
        notes: "戻せるかの判断は設計に依存する。",
      },
      {
        target: "確認の強さが重大さに釣り合っているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["設計レビュー"],
        notes: "利用者と文脈で重大さが変わる。",
      },
      {
        target: "権限説明が実装と一致しているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["プライバシーマニフェスト", "ネットワーク監査"],
        notes: "画面の文言だけでは足りない。",
      },
    ],
    rootCauses: [
      "「元に戻せる」は保持期間やバックアップで変わり、画面コードだけでは判断できない。",
      "同じ削除でも下書きと共有データでは重大さが違う。",
      "確認を増やす／減らす判断は頻度と被害のバランスに依存し一律にできない。",
    ],
    realisticApproach:
      "destructive ロールと不可逆フローの入力確認は静的・E2E で守り、Undo の要否と文言は設計レビューで決める。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
    },
    "web-mobile": {
      status: "applies",
      role: "core",
    },
    ios: {
      status: "applies",
      role: "core",
    },
    android: {
      status: "applies",
      role: "core",
    },
  },
  checklist: [
    "元に戻せる操作に確認ダイアログを出していないか。代わりに直後の取り消しがあるか。",
    "元に戻せない操作で、失うものと別途必要な手続きを実行前に具体的に示しているか。",
    "権限やデータ利用を求める直前に目的を説明し、実装と一致しているか。",
  ],
  relatedThemeIds: ["09", "17", "32", "34"],
  sourceIds: ["apple-hig-alerts", "material-3-dialogs", "wcag-name-role-value", "nng-heuristics"],
} satisfies CompleteTheme;
