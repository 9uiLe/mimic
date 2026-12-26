import type { CompleteTheme } from "../../../schema/theme";

const desktopNa =
  "Web PC の初回訪問は OS 権限ダイアログが主題にならないが、スキップ不能なツアーや未体験のログイン壁は同じ離脱構造を生む。hover 前提の操作説明はテーマ01や07で扱う。";

export const theme = {
  id: "12",
  slug: "12-onboarding-ftue",
  status: "complete",
  phase: 3,
  title: { ja: "オンボーディングと初回体験", en: "FTUE" },
  summary:
    "ユーザーがアプリを初めて開いてから「これは使える」と実感するまでの最短距離を設計し、不要な離脱を防ぐ原則を学びます。",
  tldr: {
    lead: "説明ではなく、最初の成功体験（Aha Moment）へ最短で導く",
    body: "初回ユーザーは使い方カルーセルを読みません。価値を実感する前のログイン壁・課金壁・OS権限ダイアログを取り払い、最小ステップでコア価値を1回体験させる（Time to Value の短縮）ことが FTUE 設計の本質です。",
  },
  sharedPrinciples: [
    "起動直後の静的カルーセルは原則置かない。価値体験のあとで段階的に説明する。",
    "アカウントが法的に不要なら遅延登録（Lazy Registration）でコア体験を先に通す。",
    "OS 権限はユーザーの明示操作と文脈のあとで、プリパーミッションを挟んでから要求する。",
    "課金や通知の訴求は、ユーザーがメリットを理解した瞬間に限定する。",
  ],
  termIds: [
    "ftue",
    "time-to-value",
    "aha-moment",
    "registration-wall",
    "pre-permission",
    "progressive-onboarding",
    "lazy-registration",
  ],
  demos: [
    {
      id: "onboarding-flow",
      title: "具体例：壁だらけの初回起動 vs 価値先出し",
      caption:
        "Before と After を切り替え、カルーセル・ログイン壁・権限タイミングの違いをタップで比較できます。",
      file: "demos/OnboardingFlowDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ダウンロード直後のユーザーは低い熱量で「とりあえず試す」だけです。メール入力・5枚スライド・意味不明な通知許可が先に来ると、心理コストが見込み価値を上回り即離脱します。",
    cognitiveOrStructural:
      "人は得られる価値が払う手間（入力・判断・プライバシー提供）を上回ったときだけ行動します。iOS の通知・カメラ権限は一度拒否されると設定アプリ誘導になり、回復コストが極めて高いです。",
    whyItSolves:
      "ゲスト状態やサンプルデータで即1回成功体験を作ると、「保存したい」「忘れたくない」という動機が生まれます。その瞬間にアカウント保存やリマインドを提案すると、摩擦が助かる提案へ反転します。",
    practicalPrinciples:
      "Aha Moment から逆算する。起動直後カルーセルは廃止し、遅延登録と操作トリガー型の権限要求を徹底する。",
  },
  engineering: {
    conclusion:
      "起動直後の権限呼び出しやオンボーディング離脱ファネルは検知できるが、何が Aha Moment かの定義と体験設計は自動化できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "起動直後の OS 権限要求",
        detect: "possible",
        autofix: "impossible",
        tools: ["SwiftLint", "Android Lint", "静的解析ルール"],
        notes: "ライフサイクル内の requestAuthorization 呼び出しを禁止できる。",
      },
      {
        target: "オンボーディング各ステップの離脱率",
        detect: "possible",
        autofix: "impossible",
        tools: ["Analytics ファネル", "Amplitude", "Firebase"],
        notes: "ドロップ箇所を定量検知できる。",
      },
      {
        target: "スキップ不能なカルーセルの有無",
        detect: "partial",
        autofix: "impossible",
        tools: ["UI テスト", "Playwright タップ数上限"],
        notes: "ホーム到達までのステップ数上限を検証できる。",
      },
      {
        target: "Aha Moment の定義・遅延登録の妥当性",
        detect: "impossible",
        autofix: "impossible",
        tools: ["プロダクト分析", "ユーザビリティテスト"],
        notes: "ビジネスモデルと法的要件に依存する。",
      },
    ],
    rootCauses: [
      "コア価値の非自明性：コードから継続率を最も高める体験は読み取れない。",
      "金融アプリのようにログインが法的必須なケースと不要なログイン壁を機械では区別できない。",
      "プリパーミッションの納得感は、直前のユーザー操作とコピーの文脈に依存する。",
    ],
    realisticApproach:
      "起動直後権限を Lint で禁止し、ファネルで離脱ステップを計測する。Aha Moment と登録タイミングは定性テストで決める。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright", "ファネル計測", "axe-core"],
      impossibleReason: "初回訪問かログイン済みか、デモデータの適切さは文脈判断が必要。",
      guardrails: [
        "初回のみの全画面ツアーをスキップ可能にする。",
        "localStorage やゲストセッションで体験を先に通し、保存時だけ登録を促す。",
      ],
      codeExample: {
        language: "typescript",
        title: "遅延登録のゲスト状態",
        source: `const guest = loadGuestDraft() ?? seedSampleTask();
renderHome(guest);
signupGate.when = "onSave" | "onSync"; // コア体験の後だけ登録を表示`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright 390px", "Notification API 監査"],
      impossibleReason: "PWA のインストールバナーと通知許可の最適タイミングはプロダクト依存。",
      guardrails: [
        "Notification.requestPermission はユーザー操作の直後だけ呼ぶ。",
        "スキップ不能なスプラッシュ連打を置かない。",
      ],
      codeExample: {
        language: "javascript",
        title: "操作後の通知プリパーミッション",
        source: `reminderButton.addEventListener("click", async () => {
  if (!await showInAppPrePrompt()) return;
  await Notification.requestPermission();
});`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "XCUITest", "Analytics"],
      impossibleReason: "どの操作が Aha Moment かはプロダクト固有。",
      guardrails: [
        "UNUserNotificationCenter.requestAuthorization を onAppear / AppDelegate 起動直後に置かない。",
        "プリパーミッション UI を挟み、ユーザーの肯定操作のあとだけシステムダイアログを出す。",
      ],
      codeExample: {
        language: "swift",
        title: "権限要求のトリガーを型で限定する",
        source: `enum NotificationPromptTrigger {
    case afterFirstTaskCreated
    case fromReminderSettings
}

func requestNotificationIfAppropriate(
    trigger: NotificationPromptTrigger,
    userAcceptedPrePrompt: Bool
) async -> Bool {
    guard userAcceptedPrePrompt else { return false }
    let center = UNUserNotificationCenter.current()
    let settings = await center.notificationSettings()
    guard settings.authorizationStatus == .notDetermined else {
        return settings.authorizationStatus == .authorized
    }
    return (try? await center.requestAuthorization(options: [.alert, .sound, .badge])) ?? false
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Android Lint", "Firebase", "Compose UI Test"],
      impossibleReason: "POST_NOTIFICATIONS の訴求タイミングはユースケース依存。",
      guardrails: [
        "POST_NOTIFICATIONS を Activity.onCreate 直後に要求しない。",
        "Material の説明画面のあと、ユーザー操作でシステムダイアログへ進む。",
      ],
      codeExample: {
        language: "kotlin",
        title: "リマインド ON のあとで権限要求",
        source: `fun onReminderToggled(enabled: Boolean) {
  if (!enabled) return
  if (!shouldShowPrePermission()) showEducationalSheet()
  else requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS))
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "初回訪問でもコア画面を即見せ、ツアーはスキップ可能か後回しにする。",
        "登録は保存・同期が必要になった瞬間に限定する。",
      ],
      constraints: [
        "広い画面だからといって説明スライドを増やしすぎない。",
        "ブラウザ通知は Chrome / Safari で挙動が異なる。",
      ],
      interactions: [
        "キーボードでもオンボーディングをスキップ・完了できる。",
        "ゲスト状態のデータは明示的に保存タイミングを示す。",
      ],
      detectionNotes: "初回セッションのファネルと、ツアースキップ率を計測する。",
      sourceIds: ["nng-heuristics", "nng-progressive-disclosure", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "モバイル Web もアプリと同様に Time to Value を最短にする。",
        "通知許可はタップの直後だけ要求する。",
      ],
      constraints: [
        "アドレスバーが上下し、全画面オーバーレイが押しにくい。",
        "PWA インストールバナーは別ファネルとして扱う。",
      ],
      interactions: ["タップでコア操作に到達できる。", "権限はインアプリ説明のあと。"],
      detectionNotes: "390px Playwright で初回ホーム到達タップ数と permission 呼び出し箇所を確認する。",
      sourceIds: ["nng-heuristics", "wcag-target-size-minimum", "material-3"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "起動直後カルーセルとログイン壁を避け、ホームを即表示する。",
        "通知・写真・位置はプリパーミッションのあと、ユーザー操作で要求する。",
      ],
      constraints: [
        "一度拒否した権限は設定アプリ誘導になり回復が難しい。",
        "Sign in with Apple など必須ログインは理由を画面内で説明する。",
      ],
      interactions: [
        "コア操作成功の直後に文脈付きで権限を提案する。",
        "遅延登録で体験を先に完了させる。",
      ],
      detectionNotes: "SwiftLint で起動直後 requestAuthorization を禁止し、XCUITest でタップ数を測る。",
      sourceIds: ["apple-hig", "apple-hig-alerts", "nng-progressive-disclosure"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "初回に長い ViewPager ツアーを強制しない。",
        "POST_NOTIFICATIONS は価値理解後の操作トリガーで出す。",
      ],
      constraints: [
        "Android 13+ の通知権限は別途明示が必要。",
        "Google サインイン必須も理由を先に示す。",
      ],
      interactions: [
        "サンプルタスクで Aha Moment を作る。",
        "Educational UI からシステムダイアログへ進む。",
      ],
      detectionNotes: "Lint で起動時権限要求を検知し、ファネルでステップ離脱を見る。",
      sourceIds: ["material-3", "material-3-dialogs", "nng-heuristics"],
    },
  },
  checklist: [
    "初回起動からコア価値を1回体験するまでに、削れるスライドや不要入力が残っていないか。",
    "OS 権限ダイアログをユーザーの明示操作より前（起動直後など）に出していないか。",
    "ログイン必須にする場合、体験前にアカウントが必要な理由（遅延登録ではダメなのか）を説明できるか。",
  ],
  relatedThemeIds: ["08", "11", "14", "18"],
  sourceIds: ["nng-heuristics", "nng-progressive-disclosure", "apple-hig", "material-3"],
} satisfies CompleteTheme;