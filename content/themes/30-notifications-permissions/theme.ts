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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["ESLint", "Playwright", "Service Worker 計測"],
      impossibleReason:
        "ブラウザ通知はユーザー操作後にしか許可を求められず、最適な説明タイミングは文脈次第。",
      guardrails: [
        "Notification.requestPermission をページ読み込み直後に呼ばない。",
        "拒否後は in-app で設定案内を出す。",
      ],
      codeExample: {
        language: "typescript",
        title: "許可状態に応じた分岐",
        source: `async function requestNotifyAfterIntent(): Promise<"granted" | "deferred"> {
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") {
    openNotificationSettingsHelp();
    return "deferred";
  }
  const accepted = await showPrePromptSheet();
  if (!accepted) return "deferred";
  const result = await Notification.requestPermission();
  return result === "granted" ? "granted" : "deferred";
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "ESLint", "PWA 監査"],
      impossibleReason:
        "モバイルブラウザは OS 通知と Web 通知の境界があり、説明の最適化は人が行う。",
      guardrails: [
        "初回ビューポートで通知バナーを出さない。",
        "プレプロンプトのタップ領域は 44px 以上。",
      ],
      codeExample: {
        language: "javascript",
        title: "ユーザー操作後にだけ許可を要求",
        source: `ctaButton.addEventListener("click", async () => {
  const ok = await showPrePrompt();
  if (!ok) return;
  await Notification.requestPermission();
});`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "XCUITest", "UNUserNotificationCenter モック"],
      impossibleReason: "どの画面でプレプロンプトを出すかはプロダクトの価値文脈による。",
      guardrails: [
        "requestAuthorization を App 起動直後に呼ばない。",
        "denied のときは UIApplication.openSettingsURLString へ誘導する。",
      ],
      codeExample: {
        language: "swift",
        title: "NotificationPermissionGate",
        source: `enum NotificationGateResult {
  case alreadyAuthorized
  case showPrePrompt
  case showSettingsGuide
}

struct NotificationPermissionGate {
  func evaluate() async -> NotificationGateResult {
    let settings = await UNUserNotificationCenter.current().notificationSettings()
    switch settings.authorizationStatus {
    case .authorized, .provisional, .ephemeral: return .alreadyAuthorized
    case .notDetermined: return .showPrePrompt
    case .denied: return .showSettingsGuide
    @unknown default: return .showPrePrompt
    }
  }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Lint", "Espresso", "通知チャンネル検査"],
      impossibleReason:
        "Android 13+ の通知権限はチャンネル設計とセットで、文脈の最適化は人が行う。",
      guardrails: [
        "複数の危険権限を起動時にまとめて要求しない。",
        "shouldShowRequestPermissionRationale を無視しない。",
      ],
      codeExample: {
        language: "kotlin",
        title: "文脈シート後に権限を要求",
        source: `fun onUserRequestedDeliveryAlerts() {
  if (!prefs.prePromptSeen) {
    showPrePrompt(onDecline = { /* OS 権限を消費しない */ })
    return
  }
  requestPermissions.launch(Manifest.permission.POST_NOTIFICATIONS)
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "ブラウザ通知はサイト内の明確な利益説明のあとにだけ案内する。",
        "プッシュとは別に、アプリ内トーストとメールで割り込み階層を分ける。",
      ],
      constraints: [
        "permission === denied のあとブラウザ設定を開けないため、手順説明が必須。",
        "複数タブで同時に許可を求めない。",
      ],
      interactions: [
        "許可前にプレモーダルで頻度とオプトアウトを説明する。",
        "キーボードでプレプロンプトを操作できる。",
      ],
      detectionNotes: "Playwright で初回 paint 前の requestPermission 呼び出しを監視する。",
      sourceIds: ["mdn-notifications-api", "nng-heuristics"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "PWA でも OS レベルの通知許可は 1 回が貴重。文脈型プレプロンプトを挟む。",
        "バッジとアプリ内バナーで即時割り込みを減らす。",
      ],
      constraints: [
        "iOS Safari の Web Push は制約が多く、説明不足は即拒否につながる。",
        "アドレスバー表示で画面が狭いときは説明を段階表示する。",
      ],
      interactions: [
        "注文完了などの成功直後にだけ通知提案を出す。",
        "「今はしない」は同等サイズのボタンで提供する。",
      ],
      detectionNotes: "390px Playwright と権限フローの E2E を使う。",
      sourceIds: ["mdn-notifications-api", "apple-requesting-permission"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "HIG の Requesting permission に従い、価値を体感した直後に求める。",
        "provisional で静かに価値を届け、本許可へ段階移行できる。",
      ],
      constraints: [
        "システムダイアログは原則 1 回。初回拒否後は設定アプリ誘導が必要。",
        "ATT と通知を起動直後に連続で出さない。",
      ],
      interactions: [
        "プレプロンプトはシートやインラインカードで、44pt タップ領域を守る。",
        "通知センターとバナーの重要度をチャンネル設計に反映する。",
      ],
      detectionNotes: "起動トレースと UI テストで cold launch 権限呼び出しを禁止する。",
      sourceIds: ["apple-requesting-permission", "apple-user-notifications"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "通知チャンネルで割り込み階層を表現し、販促は初期オフにできるようにする。",
        "権限は機能利用の文脈で説明してから要求する。",
      ],
      constraints: [
        "POST_NOTIFICATIONS は Android 13 以降で実行時権限。説明なしの一括要求は避ける。",
        "Do Not Disturb と静穏時間を尊重する。",
      ],
      interactions: [
        "rationale 表示後にシステムダイアログへ進む。",
        "拒否後は設定画面 deep link でチャンネル単位の案内をする。",
      ],
      detectionNotes: "起動時パーミッションとチャンネル既定の Lint / UI テストを使う。",
      sourceIds: ["android-permissions-best-practices", "material-3-dialogs"],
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
