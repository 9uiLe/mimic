import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "45",
  slug: "45-select-picker-combobox",
  status: "complete",
  category: "components-craft",
  title: { ja: "Select / Picker / Combobox", en: "Select / Picker / Combobox" },
  summary: "選択肢の数と検索の要否で、選択UIを切り替える。",
  tldr: {
    lead: "「いくつあるか」と「いくつ選ぶか」で提示方法を決め、多いときは探せるようにする",
    body: "4つ以下はセグメンテッドやラジオで全体を見せ、5〜10はメニューやピッカー、11以上は検索できるシートやコンボボックスです。複数選択はチップと件数表示で閉じた後も確認でき、空結果は何が見つからなかったかを伝えます。",
  },
  sharedPrinciples: [
    "N ≤ 4 は全体表示、N > 10 は検索付き、のしきい値をデザインシステムに書く。",
    "閉じた状態の値は省略せず、複数は件数かチップで示す。",
    "match は label ∪ reading ∪ aliases を正規化して比較する。",
    "一覧行は H_row ≥ 44pt、H_list は viewport の一定割合まで。",
  ],
  termIds: [
    "select-control",
    "picker-ui",
    "combobox",
    "searchable-selection-sheet",
    "multi-select-chips",
    "incremental-search",
  ],
  demos: [
    {
      id: "select-picker-panel",
      title: "具体例：選択 UI の Before / After",
      caption:
        "Before / After を切り替え、セグメンテッド・検索シート・チップを操作して、選択肢の数に応じた提示の差を比べられます。",
      file: "demos/SelectPickerDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "検索のない長い一覧はスクロールが増え、閉じた表示が省略されると選んだ値を確認できません。複数選択で件数が見えないと選び漏れに気づけません。",
    cognitiveOrStructural:
      "一覧を目で追う手間は件数に比例し、思い出せる手がかり（入力）は探索コストを下げます。",
    whyItSolves:
      "少ない選択肢は見せたまま、多い選択肢は入力で候補を減らし、チップと件数で結果を残します。",
    practicalPrinciples:
      "よく選ばれる項目を上に、シート高さは 0.5〜0.9×viewport、完了ボタンに件数を載せる。",
  },
  engineering: {
    conclusion:
      "選択肢数に対する検索有無・件数表示・行高は検知できるが、並び順としきい値例外は内容判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "10 個超で検索欄なし",
        detect: "partial",
        autofix: "impossible",
        tools: ["option count", "DOM"],
        notes: "シートへの変更は設計判断。",
      },
      {
        target: "閉じた状態の省略",
        detect: "possible",
        autofix: "partial",
        tools: ["text-overflow 検査"],
        notes: "折り返しで高さが変わる。",
      },
      {
        target: "複数選択でチップ/件数なし",
        detect: "possible",
        autofix: "partial",
        tools: ["DOM パターン"],
        notes: "表示形式は判断が要る。",
      },
    ],
    rootCauses: [
      "しきい値はラベル長・頻度で例外がある。",
      "別名データがなければ検索品質は判断できない。",
      "並び順は探し方に依存する。",
    ],
    realisticApproach: "件数・検索・行高は自動化し、並びと例外はレビューで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe", "Playwright"],
      impossibleReason: "ホイール型かリスト型かは文脈判断。",
      guardrails: [
        "listbox/combobox パターンにキーボード操作を実装する。",
        "ネイティブ select は少数選択に限定する。",
      ],
      codeExample: {
        language: "html",
        title: "combobox の aria 関係",
        source: `<input role="combobox" aria-expanded="true" aria-controls="list" />
<ul id="list" role="listbox">...</ul>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "シートかフル画面かは情報量による。",
      guardrails: [
        "シート開放時は背面を inert + aria-hidden にする（showModal は使わない）。",
        "検索 input は 16px 以上。",
      ],
      codeExample: {
        language: "typescript",
        title: "提示方法の選択",
        source: `function presentation(n: number, multi: boolean) {
  if (multi) return n > 10 ? "searchableSheet" : "checkboxList";
  if (n <= 4) return "segmented";
  if (n <= 10) return "menu";
  return "searchableSheet";
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Preview"],
      impossibleReason: "Picker vs Menu の選択は頻度による。",
      guardrails: [
        "searchable + presentationDetents でシート高さを制限。",
        "選択中セクションを一覧上部に出す。",
      ],
      codeExample: {
        language: "swift",
        title: "SearchableMultiSelectSheet",
        source: `.searchable(text: $query, prompt: "食材名で検索")
.presentationDetents([.medium, .large])`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "ExposedDropdownMenu vs Modal の選択は文脈による。",
      guardrails: [
        "ModalBottomSheet + SearchBar + LazyColumn。",
        "AssistChip で選択済みを外せるようにする。",
      ],
      codeExample: {
        language: "kotlin",
        title: "一覧の最大高さ",
        source: `val maxH = min(options.size * rowH, (viewportH * 0.6f).dp)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "少数は radio/segmented、多数は combobox + listbox。",
        "矢印キーと Enter で listbox を操作する。",
      ],
      constraints: ["ネイティブ select のスタイル制限。", "フォーカスが一覧にトラップされない。"],
      interactions: ["aria-activedescendant でハイライト移動。", "Escape で閉じる。"],
      detectionNotes: "APG combobox のキーボードテストを行う。",
      sourceIds: ["w3c-aria-combobox", "mdn-select-element", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["phone-frame 内シートで検索と複数選択。", "背面 inert で誤タップを防ぐ。"],
      constraints: ["ソフトキーボードでシートが隠れる。", "チップ削除は 44px 目標。"],
      interactions: ["完了でシートを閉じ件数をトリガーに反映。"],
      detectionNotes: "390px で inert と検索欄の有無を確認。",
      sourceIds: ["w3c-aria-combobox", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "presentation(n) で Segmented / Menu / Sheet を切替。",
        "filter で localizedStandardContains。",
      ],
      constraints: ["Detent で高さ上限。", "Dynamic Type でトリガー折り返し。"],
      interactions: ["完了 toolbar で dismiss。"],
      detectionNotes: "VoiceOver でトリガーと選択数を確認。",
      sourceIds: ["apple-hig-accessibility", "w3c-aria-combobox"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Filtered lazy list。", "Multi-select は Chip + Sheet。"],
      constraints: ["48dp 行。", "空結果メッセージ。"],
      interactions: ["Sheet の Back で確定せず閉じる動線も定義。"],
      detectionNotes: "Semantics で selected count。",
      sourceIds: ["material-3-accessibility", "android-compose-a11y"],
    },
  },
  checklist: [
    "選択肢の数に合った提示か。4 以下は全体表示、10 超は検索付きか。",
    "閉じた状態で値が読め、複数はチップか件数か。",
    "検索が読み・別名にも一致し、空結果が伝わるか。各行 44pt 以上か。",
  ],
  relatedThemeIds: ["01", "17", "39", "44"],
  sourceIds: [
    "w3c-aria-combobox",
    "mdn-select-element",
    "wcag-name-role-value",
    "wcag-target-size-minimum",
  ],
  designEngineering: {
    verdict: "しきい値・一覧高さ・絞り込み・件数表示は定義できる。並びと例外は人が判断する。",
    summary:
      "N≤4→Segmented、5≤N≤10→Menu、N>10→Searchable Sheet；H_list=min(N×H_row,k×H_vp)；match(label,reading,aliases)。",
    formalizableShare: 0.72,
    definitions: [
      { term: "presentation", meaning: "選択肢数と単一/複数から UI パターンを返す関数。" },
      { term: "H_list", meaning: "一覧の最大高さ。min(N×H_row, k×H_viewport)。" },
      { term: "selectedLabel", meaning: "0→placeholder、1→値、≥2→「n件選択中」。" },
    ],
    codeExample: {
      language: "typescript",
      title: "提示と絞り込み",
      source: `function presentation(n: number, allowsMultiple: boolean) {
  if (allowsMultiple) return n > 10 ? "searchableSheet" : "checkboxList";
  if (n <= 4) return "segmented";
  if (n <= 10) return "menu";
  return "searchableSheet";
}
function listMaxHeight(n: number, rowH: number, viewportH: number, k = 0.6) {
  return Math.min(n * rowH, k * viewportH);
}`,
    },
    boundary: {
      computable: ["N による提示候補", "H_list", "H_row≥44", "件数ラベル", "normalize 一致"],
      tunable: ["k=0.5〜0.9", "ホイール vs メニュー"],
      humanJudgment: ["しきい値例外", "並び順", "別名辞書", "空結果の案内文"],
    },
    lanes: {
      ios: { notes: "searchable + detents。", formula: "H_list ≤ k × viewport" },
      android: { notes: "ModalBottomSheet + SearchBar。", formula: "rowH ≥ 48dp" },
    },
  },
} satisfies CompleteTheme;
