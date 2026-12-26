import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "13",
  slug: "13-form-error-recovery",
  status: "complete",
  category: "ia-flow",
  title: { ja: "フォーム設計とエラー回復", en: "Forms & Error Recovery" },
  summary:
    "入力ミスを未然に防ぎ、エラーが起きてもユーザーが迷わず自力で修正・完了できるフォーム設計とメッセージ原則を学びます。",
  tldr: {
    lead: "エラーは「責める」のではなく「最短で直す手順」をその場に置く",
    body: "プレースホルダーをラベル代わりにせず常時ラベルを置き、制約は入力前に明示します。エラー時は該当フィールド直下に何が問題でどう直せばよいかを示し、入力途中の値を消しません。",
  },
  sharedPrinciples: [
    "常時見えるパーシステントラベルを置き、プレースホルダーだけに頼らない。",
    "Reward Early, Punish Late：blur 後までエラーを出さず、正常化した瞬間は即成功表示する。",
    "色だけでエラーを示さず、テキストとアイコンを併記する。",
    "フォーギビングフォーマットで吸収できる表記ゆれは正規化して弾かない。",
  ],
  termIds: [
    "error-recovery",
    "inline-validation",
    "persistent-label",
    "reward-early-punish-late",
    "forgiving-format",
    "error-prevention",
    "poka-yoke",
  ],
  demos: [
    {
      id: "form-recovery",
      title: "具体例：送信時アラート vs インライン回復ガイド",
      caption:
        "メールとパスワード欄を編集し、Before と After のエラー回復のしやすさを比較できます。",
      file: "demos/FormRecoveryDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "スマホのソフトウェアキーボードは入力ミスが起きやすく画面の半分を覆います。送信後に「入力エラー」とだけ言われても、どの項目をどう直せばいいか分からず離脱します。",
    cognitiveOrStructural:
      "プレースホルダーが入力と同時に消えると、欄の意味を短期記憶に頼ります。画面上部のアラートと下部の入力欄が離れると、視線往復の認知コストが跳ね上がります（近接の原則）。",
    whyItSolves:
      "常時ラベルとフィールド直下の具体的回復手順により、ユーザーは考えず手を動かして修正できます。正規化により無意味な形式エラーも減らせます。",
    practicalPrinciples:
      "1文字目から赤エラーを出さない。要件は最初から見せる。エラー文言は直し方まで書く。",
  },
  engineering: {
    conclusion:
      "ラベル欠落やキーボード種別漏れは機械検知できるが、エラー文言の親切さは自動化できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "ラベル無し入力欄（プレースホルダーのみ）",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe-core", "LabeledTextField ラッパー", "SwiftLint"],
        notes: "label 必須のコンポーネントで防げる。",
      },
      {
        target: "キーボード種別・textContentType 漏れ",
        detect: "possible",
        autofix: "partial",
        tools: ["型付き EmailField", "Android Lint", "eslint-plugin-jsx-a11y"],
        notes: "用途別フィールド型で標準設定を内包できる。",
      },
      {
        target: "入力1文字目での即エラー表示",
        detect: "partial",
        autofix: "impossible",
        tools: ["状態機械 pristine/dirty/blurred の共通化"],
        notes: "共通化すれば Punish Late を強制できる。",
      },
      {
        target: "エラー文言の具体性・解決可能性",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ライティングレビュー", "ユーザビリティテスト"],
        notes: "自然言語の親切さは人間判断が必要。",
      },
    ],
    rootCauses: [
      "空文字チェックだけでは「入力値が不正です」といった不親切な文言を通過させる。",
      "電話番号のハイフン除去と意味を持つ記号コードの区別はドメイン依存。",
      "API の汎用エラーをどのフィールドの回復アクションに紐づけるかは仕様設計そのもの。",
    ],
    realisticApproach:
      "ラベル・キーボード・aria は CI で強制し、文言品質はチェックリストと定性テストで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "eslint-plugin-jsx-a11y", "Playwright"],
      impossibleReason: "エラー文言の具体性は文脈依存。",
      guardrails: [
        "label と input を for/id で結ぶ。",
        "aria-invalid と aria-describedby でエラーテキストを関連付ける。",
      ],
      codeExample: {
        language: "html",
        title: "常時ラベルとインラインエラー",
        source: `<label for="email">メールアドレス</label>
<input id="email" type="email" autocomplete="email" aria-invalid="true" aria-describedby="email-error" />
<p id="email-error" role="alert">ドメイン（例: .com）まで含めて入力してください。</p>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "Playwright 390px", "inputmode 監査"],
      impossibleReason: "キーボード占有下での最適なエラー位置は画面次第。",
      guardrails: [
        "type=email と inputmode で適切なキーボードを開く。",
        "送信後の画面上部だけのエラーに頼らない。",
      ],
      codeExample: {
        language: "css",
        title: "フィールドとエラーの近接",
        source: `.field { display: flex; flex-direction: column; gap: var(--space-4); }
.field [role="alert"] { margin: 0; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Accessibility Audit", "SwiftLint", "XCUITest"],
      impossibleReason: "文言の親切さは自動判定できない。",
      guardrails: [
        "TextField には常に見える Text ラベルを置く。",
        "Reward Early, Punish Late を @FocusState と blur で実装する。",
      ],
      codeExample: {
        language: "swift",
        title: "ラベル必須と blur 後検証",
        source: `struct ValidatedField: View {
    let label: String
    @Binding var text: String
    let validate: (String) -> String?
    @FocusState private var isFocused: Bool
    @State private var hasBlurred = false

    private var errorMessage: String? {
        guard hasBlurred else { return nil }
        return validate(text)
    }
    // ...
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Accessibility Scanner", "Compose UI Test", "Android Lint"],
      impossibleReason: "バックエンドエラー翻訳は仕様依存。",
      guardrails: [
        "OutlinedTextField に supportingText でエラーを直下表示する。",
        "isError は色だけでなくテキストとアイコンを伴う。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Material3 の supportingText",
        source: `OutlinedTextField(
  value = email,
  onValueChange = { email = it },
  label = { Text("メールアドレス") },
  isError = showError,
  supportingText = {
    if (showError) Text("ドメイン（例: .com）まで含めて入力してください。")
  },
)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "フォーム全体を送信する前にフィールド単位で回復できるようにする。",
        "ダイアログだけでエラーを伝えず、該当欄の直下にも示す。",
      ],
      constraints: [
        "マウスとキーボードで Tab 移動できるフォーカス順を保つ。",
        "Autofill を壊す独自フォーマットを避ける。",
      ],
      interactions: [
        "Enter で送信しても入力値は消えない。",
        "エラー欄へフォーカスを移すリンクを設けてもよい。",
      ],
      detectionNotes: "axe-core の label と aria-invalid を CI に入れる。",
      sourceIds: ["nng-heuristics", "nng-error-recovery", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "キーボード表示中もエラーメッセージがフィールド近くに見えるようにする。",
        "適切な input type と autocomplete を必ず付ける。",
      ],
      constraints: [
        "画面が狭く、アラートダイアログが入力欄を隠す。",
        "ズーム防止の font-size 16px ルールと両立させる。",
      ],
      interactions: [
        "インラインで直した瞬間エラーを解除する。",
        "送信ボタンは条件未達時も押せるが、理由は欄側に示す。",
      ],
      detectionNotes: "Playwright で blur 後の role=alert の有無を確認する。",
      sourceIds: ["wcag-use-of-color", "wcag-name-role-value", "nng-error-recovery"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "HIG のアラートは確認用。入力検証はインラインを優先する。",
        "textContentType と keyboardType でエラー予防する。",
      ],
      constraints: [
        "VoiceOver でラベルとエラーが連続して読まれる順序を整える。",
        "セキュアフィールドでも要件テキストは消さない。",
      ],
      interactions: [
        "フォーカス離脱後に検証し、修正即時に成功表示へ。",
        "消去ボタンでユーザーの入力を一括削除しない。",
      ],
      detectionNotes: "実機 VoiceOver でラベル・エラー・値の読み上げを確認する。",
      sourceIds: ["apple-hig-alerts", "apple-hig-accessibility", "nng-error-recovery"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material のダイアログ単体ではなく TextField supportingText を使う。",
        "IME の種類と visualTransformation を用途に合わせる。",
      ],
      constraints: [
        "TalkBack で error 状態が伝わるよう contentDescription を乱用しない。",
        "画面回転でもエラーメッセージが欠けない。",
      ],
      interactions: [
        "フィールド単位のエラーはキーボード上でも視界に入る位置へ。",
        "正規化は onValueChange の段階で行う。",
      ],
      detectionNotes: "Compose UI Test で isError と supportingText の表示を検証する。",
      sourceIds: ["material-3-dialogs", "material-3-accessibility", "nng-heuristics"],
    },
  },
  checklist: [
    "入力を開始してもフィールド名（ラベル）と入力ルールが消えずに読み取れるか。",
    "エラー文言は「不正な値です」で終わらず、何がダメでどう直せば通るかが該当欄の直下にあるか。",
    "全角数字やハイフンなど、アプリ側で吸収できる表記ゆれをエラーとして突き返していないか。",
  ],
  relatedThemeIds: ["08", "12", "14", "17"],
  sourceIds: [
    "nng-heuristics",
    "nng-error-recovery",
    "apple-hig-alerts",
    "material-3-dialogs",
    "wcag-use-of-color",
    "wcag-name-role-value",
  ],
} satisfies CompleteTheme;
