import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "30",
  slug: "30-notifications-permissions",
  status: "complete",
  category: "ia-flow",
  title: { ja: "通知・権限リクエスト・割り込み設計", en: "Notifications & Permissions" },
  summary:
    "OS の1回限りしかない権限ダイアログを無駄撃ちせず、ユーザーの信頼と注意資源を守る文脈型リクエスト・通知階層設計を学ぶ。",
  tldr: {
    lead: "権限も通知も『アプリの都合』ではなく『ユーザーの得』が明確な瞬間にだけ頼む",
    body: "iOS のシステム権限ダイアログは原則 1 回しか表示できない貴重な資源。初回起動直後の連続リクエストは反射的拒否を招く。機能を使う直前にプレプロンプトで具体的なメリットと頻度を伝え、「今はしない」で安全に保留できるようにする。",
  },
  sharedPrinciples: [
    "起動直後に OS の権限ダイアログを直接呼ばない。",
    "OS ダイアログの前にプレプロンプトで目的・頻度を説明し、「今はしない」で権利を温存する。",
    "トランザクション通知と販促通知を分離し、頻度上限と静穏時間を仕様に組み込む。",
    "拒否済みのときは設定アプリへの復帰導線を出し、無反応にしない。",
  ],
  termIds: [
    "contextual-permission-request",
    "permission-pre-prompt",
    "interruption-hierarchy",
    "notification-fatigue",
    "provisional-notifications",
    "settings-deep-link-recovery",
  ],
  demos: [
    {
      id: "permission-flow",
      title: "具体例：Before / After 権限フロー",
      caption:
        "初回起動直後の3連打（Before）と、注文完了後の文脈型プレプロンプト（After）を切り替えて体験できます。",
      file: "demos/PermissionFlowDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "AppDelegate / onAppear で通知・位置情報・トラッキングを一気に要求すると、ユーザーは価値を知る前に「許可しない」を連打し、取り返しがつかなくなる。",
    cognitiveOrStructural:
      "理由の説明なく自由を制限されたり作業を遮られたりすると、心理的リアクタンスにより内容を検討する前に反射的に拒絶する。不意の割り込みは作業記憶を破壊する。",
    whyItSolves:
      "「到着 5 分前にだけ送る」と具体的に約束し、プレプロンプトで安全に保留できると、ユーザーは自分で選んだ感覚を持てるため許諾率と継続率が上がる。",
    practicalPrinciples:
      "通知を『送る権利』ではなく『預かっている信頼』として扱い、トランザクションと販促を別チャンネルで管理する。",
  },
  engineering: {
    conclusion:
      "起動時呼び出し禁止・頻度上限・拒否時フォールバックは機械制御できるが、どの瞬間が最も価値を感じたかは自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "起動シーケンス内での OS 権限 API 直接呼び出し",
        detect: "possible",
        autofix: "impossible",
        tools: ["Lint", "モジュール境界", "PermissionGate"],
        notes: "PermissionGate 経由のみ許可できる。",
      },
      {
        target: "通知の送りすぎ（Frequency Cap / 深夜送信）",
        detect: "possible",
        autofix: "possible",
        tools: ["配信基盤レートリミッター", "タイムゾーン別静穏時間"],
        notes: "サーバー側で機械制御できる。",
      },
      {
        target: "拒否済み（.denied）状態での無反応ボタン",
        detect: "possible",
        autofix: "partial",
        tools: ["UI テスト", "状態分岐テスト"],
        notes: "設定画面導線の有無を自動検証できる。",
      },
      {
        target: "通知の中身がユーザーにとって本当に有益か",
        detect: "impossible",
        autofix: "impossible",
        tools: ["通知オフ率・アンインストール率の分析"],
        notes: "開封率だけでは判断できない。",
      },
    ],
    rootCauses: [
      "タイミングの文脈理解は onAppear からは機械的に判別できない。",
      "短期KPIと長期信頼のトレードオフは単一ルールの自動最適化では誤りやすい。",
      "緊急度の主観差はプロダクトの価値観とユーザー属性に依存する。",
    ],
    realisticApproach:
      "起動時呼び出しを Lint で禁止し、配信基盤で頻度上限を守る。プレプロンプトの文言とタイミングは実験と UX 設計で最適化する。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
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
    "初回起動直後に OS の権限ダイアログを直接呼んでいないか？",
    "OS ダイアログの前に目的・頻度を伝えるプレプロンプトがあり、「今はしない」で OS 権限を消費せず保留できるか？",
    "権限を拒否済みの状態で機能を押したとき、設定アプリへの復帰導線が出るか？",
  ],
  relatedThemeIds: ["12", "08", "17", "31"],
  sourceIds: [
    "apple-requesting-permission",
    "apple-user-notifications",
    "android-permissions-best-practices",
    "mdn-notifications-api",
  ],
} satisfies CompleteTheme;
