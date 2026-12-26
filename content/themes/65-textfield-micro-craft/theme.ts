import type { CompleteTheme } from "../../../schema/theme";

const FIELD_CRAFT_TS = `/** blur-first, then validate on input after first error */
export type ValidatePhase = "pristine" | "touched" | "error";

export function nextValidatePhase(
  phase: ValidatePhase,
  event: "blur" | "input" | "valid",
): ValidatePhase {
  if (phase === "pristine" && event === "blur") return "touched";
  if (event === "valid") return "touched";
  if (phase === "touched" && event === "input") return "touched";
  if (event === "blur") return phase;
  return phase;
}

export function restoreCaret(
  value: string,
  start: number,
  end: number,
): { value: string; start: number; end: number } {
  return { value, start: Math.min(start, value.length), end: Math.min(end, value.length) };
}`;

export const theme = {
  id: "65",
  slug: "65-textfield-micro-craft",
  status: "complete",
  category: "components-craft",
  title: { ja: "テキストフィールドの細部解剖", en: "TextField Micro-Craft" },
  summary:
    "領域予約・検証タイミング・キャレット復元・クリア時のフォーカス・16px 下限など、入力中の細部を仕上げる。",
  tldr: {
    lead: "TextField の状態設計の次は、入力中のレイアウト安定と検証の手触りを閉じ込める",
    body: "メッセージスロットで縦跳ねを防ぎ、blur 後に叱りエラー後は入力で褒めます。クリア後もフォーカスを残し、16px・focus-within・tabular nums・readonly/disabled を分けます。",
  },
  sharedPrinciples: [
    "helper/error は同じスロットに排他し、min-height で領域を常時確保。",
    "初回検証は blur、エラー表示後は input で随時再検証。",
    "クリア後は focus を欄に戻し、マスク適用後はキャレットを復元。",
    "font-size ≥ 16px、ラッパー focus-within リング、数値は tabular-nums。",
  ],
  termIds: [
    "field-message-slot",
    "validation-reward-punish",
    "caret-position-restore",
    "clear-focus-retention",
    "input-font-16px",
    "focus-within-ring",
    "disabled-vs-readonly",
  ],
  demos: [
    {
      id: "text-field-validation",
      title: "具体例① blur 先・入力後解除（reward early, punish late）",
      caption:
        "1文字で叱る Before と、blur まで待ちエラー後は入力で直す After を実際に入力して比べられます。",
      file: "demos/TextFieldValidationDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "text-field-message-slot",
      title: "具体例② メッセージスロットと領域予約",
      caption:
        "エラー出現でフォームが跳ねる Before と、固定スロットの After を切り替えボタンで確認できます。",
      file: "demos/TextFieldMessageSlotDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "text-field-format",
      title: "具体例③ 16px・数値書式・クリア・readonly/disabled",
      caption:
        "小さい字とズームリスクの Before と、16px・tabular nums・クリアフォーカス維持・状態分離の After です。",
      file: "demos/TextFieldFormatDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "メッセージの遅延挿入で CTA が動き、即時エラーが入力を妨げ、クリアでキーボードが閉じ、14px で iOS がズームします。",
    cognitiveOrStructural:
      "入力中は修正に集中したく、エラーは完成に近づいたときや離脱時に知りたい。フォーカス維持は文脈の連続性を守ります。",
    whyItSolves:
      "スロット予約と検証フェーズ、フォーカス・キャレット作法でフィールド単位の体験が安定します。",
    practicalPrinciples:
      "Field コンポーネントがスロット高・検証状態機械・clear handler を API に含める。",
  },
  engineering: {
    conclusion: "スロット高・16px・blur 前エラーは検知可能。エラー文の質は言語判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "メッセージ出現の layout shift",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright", "CLS"],
        notes: "min-height スロット。",
      },
      {
        target: "font-size < 16px on input",
        detect: "possible",
        autofix: "possible",
        tools: ["computed style"],
        notes: "モバイル Web。",
      },
      {
        target: "初文字エラー",
        detect: "partial",
        autofix: "partial",
        tools: ["操作テスト"],
        notes: "仕様と一致するか。",
      },
    ],
    rootCauses: ["キャレット復元はマスク仕様に依存。", "readonly の見た目はブランド次第。"],
    realisticApproach: "寸法・検証タイミングを自動化、コピーはレビュー。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe", "Playwright"],
      impossibleReason: "エラー文案。",
      guardrails: [":focus-within on wrapper", "message slot min-height"],
      codeExample: {
        language: "css",
        title: "focus-within リング",
        source: `.field-wrap:focus-within {
  box-shadow: 0 0 0 2px var(--color-bg), 0 0 0 4px var(--color-focus);
}
.field-wrap input { outline: none; font-size: 16px; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "キーボード種別は端末依存。",
      guardrails: ["input font-size 16px", "clear 44px hit"],
      codeExample: {
        language: "css",
        title: "メッセージスロット",
        source: `.field-messages { min-height: 2.5rem; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["XCTest"],
      impossibleReason: "selectedRange API はフィールド型次第。",
      guardrails: ["保存した selectedRange を復元", "クリア後 FocusState"],
      codeExample: {
        language: "swift",
        title: "キャレット復元",
        source: `let range = field.selectedRange
field.text = formatted
field.selectedRange = range`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "VisualTransformation ごとのカーソル。",
      guardrails: ["TextFieldValue selection 更新", "readOnly vs enabled"],
      codeExample: {
        language: "kotlin",
        title: "クリアとフォーカス",
        source: `onClear = {
  onValueChange(TextFieldValue(""))
  focusRequester.requestFocus()
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["focus-within", "message slot"],
      constraints: ["aria-describedby 結線"],
      interactions: ["Tab でクリアへ、Enter 送信しない"],
      detectionNotes: "Tab・スロット高",
      sourceIds: ["wcag-error-suggestion", "wcag-focus-visible", "wcag-error-identification"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["16px", "クリアフォーカス"],
      constraints: ["ズーム", "safe-area"],
      interactions: ["inputmode"],
      detectionNotes: "390px font-size",
      sourceIds: ["mdn-input-font-size-ios", "hoober-hold-mobile"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["selectedRange", "スロット高"],
      constraints: ["Dynamic Type 下限"],
      interactions: ["クリア後フォーカス"],
      detectionNotes: "VoiceOver error",
      sourceIds: ["apple-hig", "wcag-error-suggestion"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["supportingText スロット", "readOnly"],
      constraints: ["IME"],
      interactions: ["FocusRequester"],
      detectionNotes: "16sp 計測",
      sourceIds: ["material-3", "wcag-error-suggestion"],
    },
  },
  checklist: [
    "メッセージスロットが予約され、エラーでフォームが跳ねないか。",
    "blur 先・エラー後入力解除と 16px・focus-within があるか。",
    "クリアフォーカスと readonly/disabled の区別が説明されているか。",
  ],
  relatedThemeIds: ["43", "63", "56", "41"],
  sourceIds: [
    "mdn-input-font-size-ios",
    "wcag-error-suggestion",
    "wcag-error-identification",
    "wcag-focus-visible",
    "hoober-hold-mobile",
  ],
  designEngineering: {
    verdict: "スロット高・16px 下限・検証フェーズ・tabular nums は式化できる。エラー文は人が書く。",
    summary:
      "H_msg ≥ 2.5rem；font ≥ 16px；pristine→touched on blur；error 後 input 再検証；caret' = min(caret, |v|)。",
    formalizableShare: 0.71,
    definitions: [
      { term: "H_msg", meaning: "メッセージスロットの最小高さ。helper と error で共有。" },
      { term: "pristine", meaning: "未 blur。入力中はエラー表示しない。" },
    ],
    codeExample: {
      language: "typescript",
      title: "検証フェーズとキャレット",
      source: FIELD_CRAFT_TS,
    },
    boundary: {
      computable: [
        "message min-height",
        "font-size 16",
        "blur-first 状態",
        "tabular-nums",
        "readonly vs disabled 属性",
      ],
      tunable: ["H_msg 2.5 vs 3rem", "クリアボタン配置"],
      humanJudgment: ["エラー文", "マスク仕様", "readonly の見た目"],
    },
    lanes: {
      ios: { notes: "selectedRange。", formula: "caret' = clamp(caret, len)" },
      android: { notes: "TextFieldValue。", formula: "font ≥ 16sp" },
    },
  },
} satisfies CompleteTheme;
