import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "12",
  slug: "12-onboarding-ftue",
  status: "complete",
  category: "ia-flow",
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
    "初回起動からコア価値を1回体験するまでに、削れるスライドや不要入力が残っていないか。",
    "OS 権限ダイアログをユーザーの明示操作より前（起動直後など）に出していないか。",
    "ログイン必須にする場合、体験前にアカウントが必要な理由（遅延登録ではダメなのか）を説明できるか。",
  ],
  relatedThemeIds: ["08", "11", "14", "18"],
  sourceIds: ["nng-heuristics", "nng-progressive-disclosure", "apple-hig", "material-3"],
} satisfies CompleteTheme;
