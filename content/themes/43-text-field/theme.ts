import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "43",
  slug: "43-text-field",
  status: "complete",
  category: "components-craft",
  title: { ja: "TextField / TextArea", en: "TextField / TextArea" },
  summary: "ラベル、入力、補助文、エラーを一つの入力単位として組む。",
  tldr: {
    lead: "入力欄は意味を示し続け、検証のタイミングと直し方を伝える部品",
    body: "ラベルは上に常時表示し、プレースホルダーは入力例だけに使います。検証はフォーカスが外れたときに行い、一度エラーになった後は入力で解除します。Default・Focus・Error・Valid・Disabled を定義し、エラーは色だけでなく文章でも伝えます。",
  },
  sharedPrinciples: [
    "ラベル・入力枠・補助文・エラーをひとつのコンポーネントにまとめる。",
    "gap_inner < gap_between_fields でラベルと欄の対応を保つ。",
    "検証は原則 blur、エラー解除は入力中にも行う。",
    "フォーカスリングは枠の外側に 2px 離して描く。",
  ],
  termIds: [
    "text-field",
    "top-aligned-label",
    "validation-on-blur",
    "inline-validation",
    "helper-text",
    "field-clear-button",
  ],
  demos: [
    {
      id: "text-field-states",
      title: "具体例：Before / After と入力状態の切り替え",
      caption:
        "Before / After と Default・Focus・Error・Valid・Disabled を切り替え、ラベル・検証・エラー文の差を比べられます。実際に文字を入力できます。",
      file: "demos/TextFieldStatesDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "プレースホルダーをラベル代わりにすると入力後に意味が消え、最初の一文字で赤くなると途中の値を誤りとして叱られます。E-1023 のようなコードは直し方を伝えません。",
    cognitiveOrStructural:
      "入力中は記憶に頼る余裕が少なく、見えているラベルが必要です。未完成の値は完成すれば正しくなる途中の状態です。",
    whyItSolves:
      "消えないラベルが意味を保ち、blur 検証が邪魔せず、直し方のあるエラー文が回復を助けます。",
    practicalPrinciples:
      "必須・任意を明示し、keyboardType と autocomplete を内容に合わせ、Error 時は helper と置き換える。",
  },
  engineering: {
    conclusion:
      "ラベル欠落・高さ不足・blur 前エラーは検知できるが、エラー文の分かりやすさは言語判断が必要。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "ラベルがなくプレースホルダーだけ",
        detect: "possible",
        autofix: "partial",
        tools: ["axe label"],
        notes: "文言の妥当性は人が見る。",
      },
      {
        target: "入力欄の高さが 44pt 未満",
        detect: "possible",
        autofix: "possible",
        tools: ["bounding box"],
        notes: "min-height で直せる。",
      },
      {
        target: "最初の一文字でエラー",
        detect: "partial",
        autofix: "partial",
        tools: ["操作再現テスト"],
        notes: "意図した検証タイミングかは仕様次第。",
      },
      {
        target: "エラー文が直し方を伝えるか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["レビュー"],
        notes: "言葉の意味に依存。",
      },
    ],
    rootCauses: [
      "エラーの適切さは利用者の知識と文脈による。",
      "パスワード強度など入力中フィードバックが有用な例外がある。",
      "必須項目の選択は業務要件による。",
    ],
    realisticApproach: "ラベル・寸法・検証タイミングは自動化し、文言はレビューで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe-core", "Playwright"],
      impossibleReason: "エラー文案は人が書く。",
      guardrails: [
        "label[for] と id を対応させ、aria-describedby で helper/error を結ぶ。",
        "invalid 時は aria-invalid とエラー文をセットで使う。",
      ],
      codeExample: {
        language: "html",
        title: "ラベルと describedby",
        source: `<label for="email">メールアドレス</label>
<input id="email" type="email" aria-describedby="email-hint" autocomplete="email" />
<p id="email-hint">確認メールを送ります。</p>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px", "axe"],
      impossibleReason: "フローティングラベル採用かはデザイン判断。",
      guardrails: [
        "font-size 16px 以上で iOS のズームを抑える。",
        "inputmode と autocomplete を適切に指定する。",
      ],
      codeExample: {
        language: "css",
        title: "入力欄の最小高さ",
        source: `.field-input {
  min-height: 44px;
  font-size: var(--type-body-1-size);
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Xcode Accessibility Audit"],
      impossibleReason: "フローティングラベルの是非はチーム判断。",
      guardrails: [
        "TextField に .focused と onSubmit でキーボードを制御する。",
        "検証は onChange(of: isFocused) で blur 時に実行する。",
      ],
      codeExample: {
        language: "swift",
        title: "LabeledField の blur 検証",
        source: `.onChange(of: isFocused) { _, focused in
  if !focused { error = validate(text) }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "Outlined vs Filled の選択はブランドによる。",
      guardrails: [
        "OutlinedTextField の supportingText に helper/error を載せる。",
        "Modifier.heightIn(min = 48.dp) でタップ領域を確保する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose のエラー表示",
        source: `OutlinedTextField(
  value = text,
  onValueChange = onText,
  label = { Text("メールアドレス") },
  supportingText = { Text(error ?: helper) },
  isError = error != null,
)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "トップラベルと outline の focus-visible を定義する。",
        "エラーはアイコンと文章で示し色だけにしない。",
      ],
      constraints: ["autofill 時もラベルが見える。", "IME 変換中に誤検証しない。"],
      interactions: ["Tab で欄間移動、Enter で次へまたは送信。"],
      detectionNotes: "axe label と contrast を検査する。",
      sourceIds: ["wcag-error-identification", "wcag-name-role-value", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["16px 以上の入力文字。", "クリアボタンは 44px 当たり判定。"],
      constraints: [
        "キーボードで helper が隠れる場合がある。",
        "type=tel/email で適切キーボード。",
      ],
      interactions: ["フォーカスでズームしないサイズを維持。"],
      detectionNotes: "390px で高さと font-size を計測。",
      sourceIds: ["wcag-target-size-minimum", "mdn-input-element"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "textContentType と keyboardType を内容に合わせる。",
        "クリアは frame(minWidth: 44, minHeight: 44)。",
      ],
      constraints: ["Dynamic Type で欄高さが足りる。", "SecureField は別コンポーネント。"],
      interactions: ["Focus で枠 2pt と accent 色。"],
      detectionNotes: "Inspector で label と value を確認。",
      sourceIds: ["apple-hig-accessibility", "wcag-error-identification"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["VisualTransformation でパスワード表示切替。", "Trailing icon に clear。"],
      constraints: ["フォントスケールで複数行 TextArea は clamp。"],
      interactions: ["Error で supportingText と isError。"],
      detectionNotes: "semantics で error と description を確認。",
      sourceIds: ["material-3-accessibility", "android-compose-a11y"],
    },
  },
  checklist: [
    "すべての欄に消えないラベルがあり、プレースホルダーは入力例だけか。必須・任意が分かるか。",
    "エラーは最初の一文字ではなく blur で出て、何が問題でどう直すかが書かれているか。",
    "Focus・Error・Disabled の見た目が定義され、gap_inner が欄間より小さいか。",
  ],
  relatedThemeIds: ["01", "17", "39", "41"],
  sourceIds: [
    "wcag-error-identification",
    "wcag-name-role-value",
    "wcag-target-size-minimum",
    "mdn-input-element",
  ],
  designEngineering: {
    verdict:
      "寸法・近接・フォーカスリング・検証タイミングは定義できる。文言と必須項目は人が判断する。",
    summary:
      "H_field = max(44, lineHeight + 2×padY)、gap_inner < gap_between_fields、blur 後に valid/invalid、invalid 後は input で再検証。",
    formalizableShare: 0.7,
    definitions: [
      { term: "H_field", meaning: "入力枠の高さ。max(44pt, 行の高さ + 上下 padding)。" },
      { term: "gap_inner", meaning: "ラベル↔欄、欄↔補助文。4〜8pt。" },
      { term: "Phase", meaning: "pristine | editing | blurredInvalid | blurredValid。" },
    ],
    codeExample: {
      language: "typescript",
      title: "検証の状態遷移",
      source: `type Phase = "pristine" | "editing" | "blurredInvalid" | "blurredValid";
function onEvent(phase: Phase, event: "input" | "blur", isValid: boolean): Phase {
  if (event === "blur") return isValid ? "blurredValid" : "blurredInvalid";
  if (phase === "pristine" || phase === "editing") return "editing";
  return isValid ? "blurredValid" : "blurredInvalid";
}`,
    },
    boundary: {
      computable: [
        "最小欄高 44pt",
        "gap_inner と gap_between の大小",
        "focus ring 2pt + offset 2pt",
        "blur 時検証の状態機械",
        "TextArea の行数 clamp",
      ],
      tunable: ["Valid 表示の有無", "文字数表示を出す残り割合"],
      humanJudgment: ["エラーと補助の文言", "必須項目", "入力欄の順序と削除"],
    },
    lanes: {
      ios: {
        notes: "FocusState と frame(minHeight: 44)。",
        formula: "H_field = max(44, line + 2×padY)",
      },
      android: { notes: "OutlinedTextField と heightIn(48.dp)。", formula: "minTouch = 48dp" },
    },
  },
} satisfies CompleteTheme;
