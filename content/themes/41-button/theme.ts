import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "41",
  slug: "41-button",
  status: "complete",
  category: "components-craft",
  title: { ja: "Button", en: "Button" },
  summary: "主操作・副操作・破壊的操作を、強調度とサイズの式で設計する。",
  tldr: {
    lead: "ボタンは見た目ではなく、次の行動と押した結果を伝える部品",
    body: "Primary をひとつに絞り、Secondary・Tertiary・Destructive で強さを分けます。Default・Pressed・Loading・Disabled をそろえ、読み込み中は幅を固定し、無効時は理由を近くに示します。当たり判定は H_hit = max(44pt, H_visual) を満たします。",
  },
  sharedPrinciples: [
    "ひとつの操作グループで塗りつぶしの Primary はひとつまでにする。",
    "ラベルは「OK」ではなく、押すと起きることを動詞で書く。",
    "Loading と Disabled の見た目と、無効の理由を仕様に含める。",
    "読み込み中も W_loading = W_default でレイアウトシフトを防ぐ。",
  ],
  termIds: [
    "button-hierarchy",
    "button-destructive-action",
    "touch-target-hit-area",
    "button-states",
    "double-submit",
  ],
  demos: [
    {
      id: "button-hierarchy",
      title: "具体例：階層と状態の Before / After デモ",
      caption:
        "Before / After と Default・Loading・Disabled を切り替え、同じ保存確認の場面で階層・状態・当たり判定の差を比べられます。",
      file: "demos/ButtonHierarchyDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "同じ強さのボタンが並ぶと毎回どれが推奨かを読み解く必要があり、「OK」では結果が想像できません。処理中に表示が変わらないと二重送信が起き、理由のない無効ボタンは故障に見えます。",
    cognitiveOrStructural:
      "人は周りより強い見た目を先に行動候補に選びます。押した瞬間の反応は操作が受け付けられた証拠になり、44pt 未満の当たり判定は押し損ねを増やします。",
    whyItSolves:
      "Primary をひとつにすると視線が自然に向かい、状態ごとの見た目は途中経過を伝え、動詞ラベルは押す前に結果を想像させます。",
    practicalPrinciples:
      "役割名でトークン化し、Loading・Disabled・幅固定を最初から仕様に含める。Destructive は Primary の隣に置かず確認を検討する。",
  },
  engineering: {
    conclusion:
      "当たり判定、コントラスト、Primary の重複、読み込み中の幅変化は検知できるが、ラベルの妥当性と役割の割当は文脈判断が必要。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "当たり判定が 44pt 未満",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core target-size", "Playwright bounding box"],
        notes: "見えない余白で広げられる。",
      },
      {
        target: "コントラスト不足",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core color-contrast"],
        notes: "比率は計算できるが色の選択は判断が要る。",
      },
      {
        target: "同じ画面に Primary が複数",
        detect: "possible",
        autofix: "impossible",
        tools: ["ルールベースの DOM 走査", "レビュー"],
        notes: "どれを残すかは画面目的による。",
      },
      {
        target: "読み込み中の幅の変化",
        detect: "possible",
        autofix: "possible",
        tools: ["状態ごとの描画幅計測"],
        notes: "スナップショット比較で検出可能。",
      },
    ],
    rootCauses: [
      "Primary の意味は画面の目的に依存し、コードに書かれていないことが多い。",
      "ラベルの適切さは言葉と場面の組み合わせで決まる。",
      "自動で色や余白を変えるとブランド一貫性が崩れる。",
    ],
    realisticApproach:
      "寸法・コントラスト・Primary 重複は CI で検査し、ラベルと役割はレビューで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe-core", "Playwright"],
      impossibleReason: "どの操作を Primary にするかは文脈判断。",
      guardrails: [
        "pointer と keyboard の両方で :focus-visible を定義する。",
        "type=submit の二重送信を防ぐ disabled または aria-busy を loading に付ける。",
      ],
      codeExample: {
        language: "css",
        title: "Web の最小ヒット領域とフォーカス",
        source: `.btn-primary {
  min-height: 44px;
  padding: var(--space-8) var(--space-16);
}
.btn-primary:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["axe-core target-size", "Playwright 390px"],
      impossibleReason: "片手操作での到達性は画面レイアウト次第。",
      guardrails: [
        "主要ボタンは 44px 以上のタップ領域を確保する。",
        "Loading 中は pointer-events を切り二重タップを防ぐ。",
      ],
      codeExample: {
        language: "css",
        title: "タップ領域の拡張",
        source: `.btn-hit {
  min-height: 44px;
  min-width: 44px;
  touch-action: manipulation;
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Xcode Accessibility Audit", "SwiftUI Preview"],
      impossibleReason: "HIG の視覚的階層とブランドのバランスは人が見る。",
      guardrails: [
        "buttonStyle で role ごとの見た目を固定する。",
        "frame(minHeight: 44) でヒット領域を確保する。",
      ],
      codeExample: {
        language: "swift",
        title: "SwiftUI のヒット領域",
        source: `Button("保存", action: save)
  .buttonStyle(.borderedProminent)
  .frame(minHeight: 44)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Accessibility Scanner"],
      impossibleReason: "Material のバリアント選択は画面文脈による。",
      guardrails: [
        "FilledTonal / Outlined / Text で階層を表す。",
        "Modifier.sizeIn(minWidth = 48.dp, minHeight = 48.dp) でタップ領域を満たす。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose のボタン階層",
        source: `Button(onClick = onSave, modifier = Modifier.heightIn(min = 48.dp)) { Text("変更を保存") }
OutlinedButton(onClick = onDraft) { Text("下書きに戻す") }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "hover・focus・active の状態をキーボードとマウスで分けて定義する。",
        "Primary は filled、Secondary は outline、Tertiary は text で差をつける。",
      ],
      constraints: [
        "WCAG 2.2 の Target Size と Focus Visible を満たす。",
        "フォーム送信の二重クリックで重複 POST が起きない。",
      ],
      interactions: [
        "Enter / Space で起動し、フォーカスリングで位置が分かる。",
        "Loading 中は aria-busy と文言で処理中を伝える。",
      ],
      detectionNotes: "axe と Playwright でコントラスト・タップサイズ・focus を検査する。",
      sourceIds: ["wcag-contrast-minimum", "wcag-target-size-minimum", "apple-hig-buttons"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "主要操作は親指で届く位置と 44px 以上の領域に置く。",
        "Destructive は離れた位置か確認ステップへ分離する。",
      ],
      constraints: ["ブラウザ UI で下端が隠れる。", "touch-action と二重タップズームの干渉。"],
      interactions: [
        "押下フィードバックは active 状態で即座に返す。",
        "無効理由はボタン直下に常時表示する。",
      ],
      detectionNotes: "390px 幅で bounding box と axe target-size を確認する。",
      sourceIds: ["wcag-target-size-minimum", "hoober-hold-mobile"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "borderedProminent を画面内の Primary に限定する。",
        "Pressed は scale と opacity、Disabled は理由テキストを併用する。",
      ],
      constraints: [
        "Dynamic Type でラベルが折り返しても高さが足りる。",
        "VoiceOver で role と状態を読む。",
      ],
      interactions: [
        "ヒット領域は見た目より広く contentShape で補える。",
        "Loading は ProgressView と文言。",
      ],
      detectionNotes: "Accessibility Inspector で frame と accessibilityValue を確認。",
      sourceIds: ["apple-hig-buttons", "apple-hig-accessibility"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Button / OutlinedButton / TextButton で Material の階層に対応する。",
        "48dp 最小タップと ripple で押下を返す。",
      ],
      constraints: [
        "フォントスケール拡大時の高さ確保。",
        "TalkBack で contentDescription と状態。",
      ],
      interactions: [
        "Loading は CircularProgressIndicator と enabled=false。",
        "Destructive は Error コンテナ色。",
      ],
      detectionNotes: "Compose の semantics と sizeIn を UI Test で計測する。",
      sourceIds: ["material-3", "android-compose-a11y"],
    },
  },
  checklist: [
    "ひとつの操作グループで塗りつぶし Primary がひとつで、ラベルが動詞で結果を述べているか。",
    "Default・Pressed・Loading・Disabled がそろい、読み込み中に幅が変わらないか。",
    "当たり判定が 44pt 以上で、無効ボタンの近くに理由があるか。",
  ],
  relatedThemeIds: ["01", "09", "17", "39"],
  sourceIds: [
    "apple-hig-buttons",
    "material-3",
    "wcag-contrast-minimum",
    "wcag-target-size-minimum",
  ],
  designEngineering: {
    verdict:
      "寸法・余白・状態遷移・コントラストは計算と定義で決められる。役割とラベルは人が判断する。",
    summary:
      "H_hit = max(44, H_visual)、padX = k×padY（1.5≤k≤2.0）、W_loading = W_default、状態機械で二重送信を防ぐ式をトークン化できる。",
    formalizableShare: 0.65,
    definitions: [
      { term: "H_hit", meaning: "当たり判定の高さ。max(44pt, 見た目の高さ)。" },
      {
        term: "W_loading",
        meaning: "読み込み中も保持する幅。通常表示時の outerWidth を記録して固定。",
      },
      {
        term: "Phase",
        meaning: "idle | loading | disabled。loading と disabled 中の tap は無視。",
      },
    ],
    codeExample: {
      language: "typescript",
      title: "ボタン寸法・状態のパラメトリック定義",
      source: `const buttonTokens = {
  minHit: 44,
  padY: 10,
  padX: 18,
  iconGap: 8,
  radius: 12,
} as const;

type Phase = "idle" | "loading" | "disabled";
function nextPhase(phase: Phase, event: "tap" | "done"): Phase {
  if (phase === "idle" && event === "tap") return "loading";
  if (phase === "loading" && event === "done") return "idle";
  return phase;
}

function contrastRatio(l1: number, l2: number): number {
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}`,
    },
    boundary: {
      computable: [
        "最小当たり判定 44pt/48dp",
        "padX/padY 比率 1.5〜2.0",
        "読み込み中の幅固定",
        "WCAG コントラスト 4.5:1",
        "loading/disabled 中の tap 無視",
      ],
      tunable: ["k を 1.5 と 2.0 のどちら寄りにするか", "角丸 R ≤ H_visual/2", "押下 scale 0.98"],
      humanJudgment: [
        "その画面で Primary にすべき操作",
        "ラベルが結果を正しく予告しているか",
        "無効理由の文言と Destructive の確認要否",
      ],
    },
    lanes: {
      ios: {
        notes: "pt 単位で minHeight 44 と buttonStyle を組み合わせる。",
        formula: "H_hit = max(44pt, H_visual); padX = 1.8 × padY",
      },
      android: {
        notes: "48dp 最小と Material の Filled / Outlined / Text バリアント。",
        formula: "minTouch = 48dp; W_loading = measuredWidth(idle)",
      },
    },
  },
} satisfies CompleteTheme;
