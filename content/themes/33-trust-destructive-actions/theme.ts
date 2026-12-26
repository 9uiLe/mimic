import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "33",
  slug: "33-trust-destructive-actions",
  status: "complete",
  phase: 8,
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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe-core", "ESLint カスタムルール"],
      impossibleReason: "操作の重大さと説明の十分さは文脈判断が必要。",
      guardrails: [
        "不可逆削除はモーダル内で影響を列挙し、確認語句の再入力を要求する。",
        "元に戻せる操作は aria-live で Undo を通知する。",
      ],
      codeExample: {
        language: "typescript",
        title: "重大さに応じた確認",
        source: `const severity: "reversible" | "irreversible" = "irreversible";
if (severity === "reversible") {
  await archive(id);
  showUndo({ label: "アーカイブしました", onUndo: () => restore(id) });
} else {
  openDialog({
    impacts: ["メモ3件", "購入履歴"],
    confirmPhrase: "削除",
    onConfirm: deleteAccount,
  });
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright mobile", "タップ領域検査"],
      impossibleReason: "誤タップリスクと操作頻度のトレードオフは人が決める。",
      guardrails: [
        "破壊的ボタンを主要 CTA の隣に置かない。",
        "スナックバーの Undo は 44px 以上のタップ領域を確保する。",
      ],
      codeExample: {
        language: "css",
        title: "破壊的操作を主要行から離す",
        source: `.settings-danger { margin-block-start: var(--space-24); }
.snackbar-undo { min-height: 44px; min-width: 44px; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftLint", "XCUITest", "HIG レビュー"],
      impossibleReason: "App Store 要件の解釈とビジネス影響は自動化できない。",
      guardrails: [
        "Button(role: .destructive) を不可逆操作に使う。",
        "元に戻せる操作は confirmationDialog を出さず snackbar / undo で覆う。",
      ],
      codeExample: {
        language: "swift",
        title: "SwiftUI の重大度に応じた UI",
        source: `Button("アーカイブ") { archive() }
  .confirmationDialog("削除しますか？", isPresented: $show, titleVisibility: .visible) {
    // reversible なら使わない
  }
Button("アカウントを削除", role: .destructive) { showImpactSheet = true }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Lint", "Material ガイドライン"],
      impossibleReason: "データ保持ポリシーはサーバー設計に依存する。",
      guardrails: [
        "AlertDialog では不可逆操作に TextField 確認を組み合わせる。",
        "Snackbar の action で Undo を提供する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の Snackbar Undo",
        source: `val snackbarHostState = remember { SnackbarHostState() }
scope.launch {
  val result = snackbarHostState.showSnackbar("アーカイブしました", actionLabel = "取り消す")
  if (result == SnackbarResult.ActionPerformed) undoArchive()
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "モーダルはフォーカストラップと Esc 閉じ、破壊的ボタンは視覚的に区別する。",
        "元に戻せる操作はトースト＋Undo で、ページ遷移を挟まない。",
      ],
      constraints: [
        "キーボードのみの利用者にも、確認と取り消しが同じ順序で届く必要がある。",
        "ダイアログの連続表示は確認疲れを招く。",
      ],
      interactions: [
        "不可逆削除の確認入力がスクリーンリーダーで読み上げられる。",
        "Undo 通知は aria-live で届く。",
      ],
      detectionNotes: "Playwright で dialog と snackbar のロール、disabled 状態を検査する。",
      sourceIds: ["wcag-name-role-value", "apple-hig-alerts", "material-3-dialogs"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "誤タップしやすい位置の破壊的ボタンは、シートや設定の奥に置く。",
        "Undo は親指が届く下部に表示する。",
      ],
      constraints: [
        "片手操作では確認ダイアログのボタン配置が誤タップを誘発しやすい。",
        "仮想キーボードが確認入力を隠すことがある。",
      ],
      interactions: [
        "スワイプや長押しの意図した操作だけが削除を起動する。",
        "スナックバーの取り消しは十分なタップ領域を持つ。",
      ],
      detectionNotes: "モバイル幅で bounding box とタップ領域を計測する。",
      sourceIds: ["wcag-target-size-minimum", "hoober-hold-mobile", "material-3-dialogs"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "swipeActions の破壊的操作は、リスト文脈でのみ露出する。",
        "sheet で影響を列挙し、TextField で確認語句を求める。",
      ],
      constraints: [
        "HIG の destructive と confirmationDialog の使い分けを守る。",
        "サブスクリプション解約は App Store 手続きと分けて説明する。",
      ],
      interactions: [
        "VoiceOver が影響リストを順に読む。",
        "Undo は操作直後にアクセス可能である。",
      ],
      detectionNotes: "XCUITest でボタン role と確認フィールドの有効化を確認する。",
      sourceIds: ["apple-hig-alerts", "apple-hig-buttons"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "FilledTonal ではなくエラー色で破壊的操作を示す。",
        "Snackbar の action で短い時間 Undo を提供する。",
      ],
      constraints: [
        "システムバックで確認をスキップしない。",
        "Material のダイアログ階層を壊さない。",
      ],
      interactions: [
        "TalkBack で確認フィールドの要件が読める。",
        "Undo アクションに十分なタッチ領域がある。",
      ],
      detectionNotes: "Compose UI Test でダイアログと Snackbar の表示順を検証する。",
      sourceIds: ["material-3-dialogs", "android-compose-a11y"],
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