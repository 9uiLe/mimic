import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "19",
  slug: "19-heuristic-evaluation",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "ヒューリスティック評価", en: "Nielsen's 10 Heuristics" },
  summary:
    "ニールセンの10原則を物差しに専門家レビューで致命的な使い勝手欠陥を低コストで洗い出し、深刻度で修正優先度を決める手法。",
  tldr: {
    lead: "「なんとなく使いにくい」を10の診断コードに分解する",
    body: "ヒューリスティック評価は経験則に照らして UI を点検するインスペクションです。ユーザーテストより速く明らかな欠陥を潰せるため、設計レビューの一次フィルターとして有効です。",
  },
  sharedPrinciples: [
    "3〜5人が独立評価し、結果を統合してから優先度を決める。",
    "感想ではなく「#○ 原則違反（深刻度n）」と名指しする。",
    "10原則同士のトレードオフを意識し、一つを突き詰めすぎない。",
    "洗い出し後はユーザビリティテストでドメイン特有の誤解を検証する。",
  ],
  termIds: [
    "heuristic-evaluation",
    "nielsen-heuristics",
    "severity-rating",
    "cognitive-walkthrough",
    "recognition-recall",
  ],
  demos: [
    {
      id: "heuristic-checkout",
      title: "具体例：配送先変更フローの Before / After",
      caption:
        "Before / After と4原則トグルで、進捗表示・再認・破壊操作分離・ラベル一貫性の差を確認できます。",
      file: "demos/HeuristicCheckoutDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "観点がないまま画面を見ると色やモダンさの感想に終始し、エラー回復不能や誤操作の罠など本質的欠陥がリリース後まで残ります。",
    cognitiveOrStructural:
      "10原則は短期記憶の限界・フィードバック待ちの不安・スリップ（うっかり誤操作）といった認知制約から逆算された設計指針です。",
    whyItSolves:
      "共通言語と深刻度で議論が客観化され、エンジニア・PM・デザイナー間で即座に修正合意が取りやすくなります。",
    practicalPrinciples:
      "複数人で独立評価し深刻度で並べ替えます。原則番号で記録し、ユーザーテストと併用して見落としを減らします。",
  },
  engineering: {
    conclusion:
      "構造的欠落（ローディング未表示・空エラー文・破壊ボタン直置き）は一部検知できるが、文脈や語彙の妥当性は自動化できません。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "非同期処理の loading / error / success 状態型",
        detect: "partial",
        autofix: "partial",
        tools: ["TypeScript", "UI テスト", "Storybook interaction tests"],
        notes: "状態の欠落は型で強制できる。",
      },
      {
        target: "ラベル・トークン・コンポーネント名の一貫性",
        detect: "possible",
        autofix: "partial",
        tools: ["Design Token Lint", "用語辞書チェック"],
        notes: "表記揺れは静的に拾える。",
      },
      {
        target: "破壊的操作の確認ステップ",
        detect: "partial",
        autofix: "impossible",
        tools: ["ESLint ルール", "コンポーネント API 検査"],
        notes: "構造は検査できるが重さは文脈次第。",
      },
      {
        target: "現実世界の言葉との一致・回復可能性の文言品質",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ヒューリスティック評価", "ユーザビリティテスト"],
        notes: "存在チェックでは意味は保証できない。",
      },
    ],
    rootCauses: [
      "エラーコードが技術的には正確でもユーザーに意味が伝わらない。",
      "同じ「削除」でも Undo で足りるケースと再入力が必要なケースで防止の重さが異なる。",
      "原則同士がトレードオフを起こす（最小限デザイン vs 状態視認性など）。",
    ],
    realisticApproach:
      "非同期状態と破壊操作の API を型で強制し、文言と導線の妥当性は複数人のヒューリスティック評価とテストで担保する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "Playwright", "ESLint"],
      impossibleReason: "業務用語がユーザーに通じるかはドメイン知識が必要。",
      guardrails: [
        "フォーム送信に aria-busy と進捗テキストを付ける。",
        "primary / destructive ボタンをコンポーネントで分離する。",
      ],
      codeExample: {
        language: "typescript",
        title: "Web で非同期状態を型で強制する",
        source: `type AsyncState<T> =
  | { status: "loading"; label: string }
  | { status: "ready"; data: T }
  | { status: "error"; message: string; recoveryLabel: string };`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright 390px", "Lighthouse"],
      impossibleReason: "狭い画面で何を残すかはタスク優先度による。",
      guardrails: [
        "ステップ進捗を上部に固定表示する。",
        "破壊操作を親指ゾーンの主ボタン横に置かない。",
      ],
      codeExample: {
        language: "html",
        title: "進捗と保存状態を見える化",
        source: `<p aria-live="polite">ステップ 2 / 3（自動保存済み）</p>
<button type="button" class="cta-primary">この住所に変更を保存する</button>`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "XCUITest", "Xcode Accessibility Audit"],
      impossibleReason: "HIG の慣習と業務文脈の両立は人間が判断する。",
      guardrails: [
        "ProgressView とラベルで #1 状態視認性を満たす。",
        "destructive ロールを ToolbarItem から分離する。",
      ],
      codeExample: {
        language: "swift",
        title: "SwiftUI で回復アクション付きエラー",
        source: `enum ScreenState { case loading, ready(Address), failed(userMessage: String, recover: () -> Void) }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose UI Test", "Android Lint"],
      impossibleReason: "Material のパターンとドメイン用語の整合はレビューが必要。",
      guardrails: [
        "Snackbar で undo / 再試行を提示する（#9）。",
        "FilledTonal と Error コンテナで破壊操作を隔離する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の sealed 状態",
        source: `sealed class UiState {
  data object Loading : UiState()
  data class Error(val message: String, val onRetry: () -> Unit) : UiState()
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "キーボード操作でも状態変化が視認できる。",
        "システム慣習（リンク・ボタン・フォーム）に沿う（#4）。",
      ],
      constraints: [
        "長いウィザードは進捗と戻る導線を明示する。",
        "エラーは技術コードだけにしない。",
      ],
      interactions: [
        "hover 頼みの補足を避け、常時見える状態表示を使う。",
        "Tab 順は論理順と一致させる。",
      ],
      detectionNotes: "Playwright と axe-core でフォーカス、aria-live、ボタン役割を検査する。",
      sourceIds: ["nng-heuristics", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "片手操作でも進捗と危険操作の距離を確保する。",
        "登録済みデータはチップやリストで再認させる（#6）。",
      ],
      constraints: [
        "アドレスバーで高さが変わっても進捗が隠れない。",
        "誤タップしやすい並びを避ける。",
      ],
      interactions: ["タップ後のフィードバックを 150ms 以内に示す。", "破壊操作は確認シートへ。"],
      detectionNotes: "390px Playwright で誤配置ボタンと状態ラベルを確認する。",
      sourceIds: ["nng-heuristics", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "NavigationStack と progress で現在地を示す。",
        "登録済み住所は List で選ばせる。",
      ],
      constraints: [
        "アラート乱用で #8 最小限デザインを壊さない。",
        "VoiceOver で状態が読めること。",
      ],
      interactions: ["スワイプ戻ると編集中警告を出す（#3）。", "destructive は赤ラベル＋確認。"],
      detectionNotes: "Accessibility Audit と XCUITest で状態ラベルを検証する。",
      sourceIds: ["nng-heuristics", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material ウィザードと Stepper で進捗を表示。",
        "過去住所は ExposedDropdown で再認。",
      ],
      constraints: ["TalkBack でステップが連続して読めること。", "Snackbar で軽い Undo を提供。"],
      interactions: ["戻るキーで下書き保存を確認。", "危険操作は別画面へ。"],
      detectionNotes: "Lint と Compose UI Test でボタン階層を検査する。",
      sourceIds: ["nng-heuristics", "material-3"],
    },
  },
  checklist: [
    "保存・送信・削除など非同期操作に進行中・成功・失敗＋回復導線があるか。",
    "ユーザーに別画面の数値や ID を覚えて入力させていないか。",
    "取り消せない操作が主ボタンの隣に同じ見た目で並んでいないか。",
  ],
  relatedThemeIds: ["20", "22", "23", "24"],
  sourceIds: ["nng-heuristics", "nng-usability-testing", "wcag-name-role-value"],
} satisfies CompleteTheme;
