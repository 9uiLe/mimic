import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "61",
  slug: "61-datetime-picker-slider",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "日時ピッカー・スライダー・範囲入力の設計",
    en: "Date & Time Picker / Slider",
  },
  summary: "日時と連続値・範囲を、精度と入力手段に合わせて選ぶ。",
  tldr: {
    lead: "日時入力は曜日が要るか、スライダーは厳密な数値が要るかで型が決まる",
    body: "生年月日は数値入力、予約はカレンダー範囲。スライダーは step 吸着＋常時数値表示＋−/＋で指でも正確に選べるようにする。",
  },
  sharedPrinciples: [
    "遠い既知の日付に月間カレンダーを強制しない。",
    "スライダーの当たり判定は 44pt 以上、数値は tabular-nums で常時表示。",
    "範囲入力では開始>終了の不正状態を作らない。",
    "正確な数値が要る場面には直接入力の逃げ道を併設する。",
  ],
  termIds: [
    "date-picker-purpose-fit",
    "range-picker-invariant",
    "slider-step-quantization",
    "slider-hit-target",
    "value-readout-tabular",
  ],
  demos: [
    {
      id: "date-slider-picker",
      title: "具体例：日時入力とスライダーの Before / After",
      caption:
        "生年月日 vs 予約期間、粗い連続スライダー vs 刻み吸着スライダーを切り替えて操作負担の差を確かめられます。",
      file: "demos/DateTimePickerSliderDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "生年月日にカレンダーを出すと数百タップになり、スライダーは指がツマミを隠して狙った値に止まらない。範囲の逆順は送信まで気づけない。",
    cognitiveOrStructural:
      "カレンダーは相対距離と曜日の道具、数値入力は既知回答の道具。ステップ吸着と読み上げ可能な現在値はファットフィンガー誤差を構造的に吸収する。",
    whyItSolves:
      "用途適合したピッカーは操作回数を桁で減らし、スライダー＋微調整は直感と精度を両立する。範囲正規化はエラーそのものを消す。",
    practicalPrinciples:
      "purpose で wheel/text vs graphical を切替。range は選択時に normalize。slider は H_hit≥44 と aria-valuetext に単位。",
  },
  engineering: {
    conclusion:
      "当たり判定・ARIA・範囲不変条件・等幅数字は検知可能。ピッカー方式の適否は人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "スライダー当たり判定 44pt 未満",
        detect: "possible",
        autofix: "partial",
        tools: ["design:gate", "Playwright"],
        notes: "透明ヒット領域の付与で一部自動修正。",
      },
      {
        target: "aria-valuenow / valuetext 欠落",
        detect: "possible",
        autofix: "partial",
        tools: ["axe", "demo-contract"],
        notes: "単位文言はコンテキスト依存。",
      },
      {
        target: "範囲 start > end",
        detect: "possible",
        autofix: "possible",
        tools: ["プロパティテスト"],
        notes: "normalizeRange を共通化。",
      },
      {
        target: "生年月日にカレンダー固定",
        detect: "impossible",
        autofix: "impossible",
        tools: ["UX レビュー"],
        notes: "フィールド意味の解釈が必要。",
      },
    ],
    rootCauses: [
      "step 刻みはドメインの意思決定精度に依存。",
      "スライダー vs テキスト vs プリセットは曖昧さの度合いで変わる。",
    ],
    realisticApproach: "物理サイズと ARIA を CI で守り、ピッカー型はレビューで用途適合を見る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe"],
      impossibleReason: "type=date のブラウザ差と用途判断。",
      guardrails: [
        "ArrowLeft/Right で 1 step、PageUp/Down で 10 step。",
        "font-variant-numeric: tabular-nums。",
      ],
      codeExample: {
        language: "css",
        title: "数値読み出し",
        source: `.readout { font-variant-numeric: tabular-nums; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "カスタムシート vs ネイティブの選択。",
      guardrails: ["inputMode=numeric の分割日付入力。", "range の高さ 44px 以上。"],
      codeExample: {
        language: "html",
        title: "分割日付",
        source: `<input inputmode="numeric" aria-label="年" autocomplete="bday-year" />`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview"],
      impossibleReason: "wheel vs graphical の最終判断。",
      guardrails: ["DatePickerStyle を purpose で切替。", "Slider に step と .monospacedDigit()。"],
      codeExample: {
        language: "swift",
        title: "用途別 DatePicker",
        source: `.datePickerStyle(purpose == .distant ? .wheel : .graphical)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "Material DatePicker の入力モード切替設計。",
      guardrails: ["DatePicker にキーボード入力トグル。", "Slider steps と 48dp タッチ。"],
      codeExample: {
        language: "kotlin",
        title: "スライダー step",
        source: `Slider(value, valueRange, steps = ((max - min) / step).toInt())`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "pointer とキーボードの両方で slider を操作可能。",
        "日付は用途で text / calendar を分ける。",
      ],
      constraints: ["ネイティブ date 入力の見た目差。", "デッド range thumb を作らない。"],
      interactions: ["ドラッグ中は valuetext 更新。", "範囲日はクリックで正規化。"],
      detectionNotes: "design:gate でヒット高さと tabular-nums。",
      sourceIds: ["wcag-target-size-minimum", "mdn-input-date", "w3c-aria-slider"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["テンキー分割入力で生年月日。", "カレンダーは近い予約に限定。"],
      constraints: ["細い range トラック。", "指でツマミが隠れる。"],
      interactions: ["−/＋で 1 step。", "range 選択で start/end 更新。"],
      detectionNotes: "390px で 44px ヒットと読み出し表示。",
      sourceIds: ["wcag-target-size-minimum", "mdn-input-date"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["distant→wheel、near→graphical。", "step 吸着時の触覚フィードバック。"],
      constraints: ["Dynamic Type で読み出し折り返し。"],
      interactions: ["VoiceOver が現在値と単位を読む。"],
      detectionNotes: "presentation と Slider step の監査。",
      sourceIds: ["apple-hig-accessibility", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Calendar + keyboard 切替。", "Material Slider の steps。"],
      constraints: ["48dp 行と thumb ヒット。"],
      interactions: ["TalkBack で range 説明。"],
      detectionNotes: "semantics で値と範囲。",
      sourceIds: ["material-3-accessibility", "material-3"],
    },
  },
  checklist: [
    "生年月日など遠い日付に月間カレンダーを強制していないか。",
    "スライダーに 44pt 以上の当たり判定と刻み吸着・常時数値があるか。",
    "範囲入力で開始>終了にならない設計か。",
  ],
  relatedThemeIds: ["07", "13", "43", "45"],
  sourceIds: [
    "wcag-target-size-minimum",
    "wcag-name-role-value",
    "mdn-input-date",
    "w3c-aria-slider",
  ],
  designEngineering: {
    verdict:
      "座標→値の量子化・当たり判定・範囲不変条件は数式化可能。ピッカー方式の選択はタスク分析が必要。",
    summary:
      "ratio=clamp((x-left)/width)；val=snapped step；H_hit=max(44,H_thumb)；low<=high-minGap。",
    formalizableShare: 0.88,
    definitions: [
      { term: "pointerToValue", meaning: "ratio から step 吸着した値を返す純関数。" },
      { term: "normalizeRange", meaning: "双方向選択後も low<=high-minGap を保証。" },
      { term: "H_hit", meaning: "見た目 22pt でも操作は 44pt 以上確保。" },
    ],
    codeExample: {
      language: "typescript",
      title: "スライダー量子化と範囲正規化",
      source: `function pointerToValue(x: number, left: number, width: number, min: number, max: number, step: number) {
  const ratio = Math.max(0, Math.min(1, (x - left) / width));
  const raw = min + ratio * (max - min);
  const snapped = min + Math.round((raw - min) / step) * step;
  return Math.max(min, Math.min(max, snapped));
}
function normalizeRange(a: number, b: number, minGap = 0): [number, number] {
  const low = Math.min(a, b);
  const high = Math.max(a, b);
  return high - low < minGap ? [low, low + minGap] : [low, high];
}`,
    },
    boundary: {
      computable: ["step 吸着", "境界クランプ", "範囲不変条件", "H_hit", "状態 idle→drag→commit"],
      tunable: ["step=500円 vs 5%", "minGap=0 vs 1日"],
      humanJudgment: [
        "カレンダー vs 数値入力の適否",
        "スライダー vs プリセットチップ",
        "時刻は wheel かステップボタンか",
      ],
    },
    lanes: {
      ios: {
        notes: "PurposeFitDatePicker と AccessibleSteppedSlider。",
        formula: "H_hit ≥ 44pt",
      },
      android: {
        notes: "Material3 DatePicker + Slider steps。",
        formula: "touch target ≥ 48dp",
      },
    },
  },
} satisfies CompleteTheme;
