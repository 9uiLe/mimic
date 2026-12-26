import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "17",
  slug: "17-accessibility",
  status: "complete",
  category: "systems-quality",
  title: { ja: "アクセシビリティ", en: "Accessibility" },
  summary:
    "視覚・運動・認知の多様性に関わらず誰もが操作できるプロダクトを作るための WCAG 基準、文字拡大、スクリーンリーダー設計の実践を学びます。",
  tldr: {
    lead: "アクセシビリティは特別な人向けの追加機能ではなく、設計品質の土台",
    body: "コントラスト比、タップ領域、文字拡大への追従、意味のある読み上げを満たす設計は、屋外の日差しや片手操作、老眼など日常的な制約も同時に解決します。",
  },
  sharedPrinciples: [
    "色だけで状態を伝えない。文字やアイコンを併用する。",
    "文字拡大時に固定高さと1行切り捨てで情報を欠損させない。",
    "アイコンのみの操作に意味のある名前を付ける。",
    "カード内の関連テキストは、読み上げ単位としてまとめる。",
  ],
  termIds: [
    "wcag-22",
    "dynamic-type",
    "voiceover",
    "talkback",
    "contrast-ratio",
    "semantic-grouping",
    "curb-cut",
    "target-size",
    "font-scale",
  ],
  demos: [
    {
      id: "dynamic-type",
      title: "具体例：文字拡大と読み上げの Before / After",
      caption: "文字サイズを切り替え、固定高さの破綻と、最小高さ＋折り返しの差を確認できます。",
      file: "demos/DynamicTypeDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "健康な20代が明るい室内で標準文字サイズで見る前提の設計は、多くの人を締め出します。薄いグレー文字、固定高さの行、ラベルのないアイコンボタンは、視覚特性や環境要因ですぐ使えなくなります。",
    cognitiveOrStructural:
      "色だけに頼らず色＋アイコン＋テキストで伝えると色覚多様性に対応できます。正しい役割と読み上げ順があれば、視覚なしでも階層を頭の中に再構成できます。",
    whyItSolves:
      "OS と Web の標準機能に乗るだけで、拡大表示でもスクリーンリーダーでも破綻しにくい UI になります。カーブカット効果により、全員の日常的な制約も同時に楽になります。",
    practicalPrinciples:
      "最大文字サイズでの崩れを必ず見る。色だけで状態を伝えない。実機でスクリーンリーダーをオンにし、主要タスクを通す。",
  },
  engineering: {
    conclusion:
      "自動チェックで検知できるのは一部。コントラスト、タップ領域、ラベル欠落は CI で拾えるが、読み上げの自然さやフォーカス順、拡大時に意味が残るかは人間と実機検証が必要。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "テキストと背景のコントラスト比",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe-core", "Accessibility Audit", "Accessibility Scanner"],
        notes: "輝度計算で検証できる。",
      },
      {
        target: "タップ領域の不足",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core target-size", "hitRegion", "Compose UI Test"],
        notes: "寸法は測れる。",
      },
      {
        target: "画像・アイコンのラベル未設定",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe-core", "Lint", "Audit"],
        notes: "空ラベルは検知できる。",
      },
      {
        target: "読み上げの自然さ・フォーカス順",
        detect: "impossible",
        autofix: "impossible",
        tools: ["実機の VoiceOver / TalkBack / スクリーンリーダー"],
        notes: "意味のまとまりは聴いて判断する。",
      },
    ],
    rootCauses: [
      "ラベルがあることと意味が通じることは別。無意味な文字列でも機械は合格にしうる。",
      "自動コントラスト補正は、ブランドトーンや視覚的階層を崩すことがある。",
      "文字拡大時に縦積みするか省略するかは、その画面で最優先すべき情報次第。",
    ],
    realisticApproach:
      "下限ルールは CI で守り、意味と順序は実機の読み上げと最大文字サイズで確認する。固定 height ではなく min-height を使う。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "Playwright", "キーボード操作確認"],
      impossibleReason: "読み上げ文言がタスクの言葉になっているかは、人が聴かないと分からない。",
      guardrails: [
        "ネイティブの button / a / label を使い、div クリックを避ける。",
        "フォーカスリングを消さない。",
      ],
      codeExample: {
        language: "html",
        title: "名前と役割を持つ Web の行",
        source: `<button type="button" class="plan-row">
  <span class="plan-title">年額プレミアムプラン（20%お得）</span>
  <span class="plan-price">¥9,800/年</span>
</button>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "Playwright 390px", "200% zoom"],
      impossibleReason: "拡大と狭い幅が重なったときの情報優先度は、画面目的による。",
      guardrails: [
        "200% 拡大と 320px 幅でも主要情報が欠けない。",
        "タッチターゲットを十分に取る。",
      ],
      codeExample: {
        language: "css",
        title: "拡大しても欠けない行",
        source: `.plan-row {
  min-height: 44px;
  display: flex; flex-wrap: wrap; gap: var(--space-8);
  align-items: center;
}
.plan-title { flex: 1 1 12rem; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Xcode Accessibility Audit", "VoiceOver", "XCUITest"],
      impossibleReason: "VoiceOver の文言が自然かは実機で聴く必要がある。",
      guardrails: [
        "Dynamic Type の TextStyle を使い、固定 height を避ける。",
        "accessibilityElement(children: .combine) で読み上げをまとめる。",
      ],
      codeExample: {
        language: "swift",
        title: "Dynamic Type と VoiceOver に耐える行",
        source: `Button(action: onSelect) {
  ViewThatFits {
    HStack { Text(title).font(.headline); Spacer(); Text(priceText).font(.subheadline) }
    VStack(alignment: .leading) { Text(title).font(.headline); Text(priceText).font(.subheadline) }
  }
  .frame(minHeight: 44)
}
.accessibilityElement(children: .combine)
.accessibilityLabel("\\(title)、\\(priceText)")`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose UI Test", "TalkBack", "Android Lint", "Accessibility Scanner"],
      impossibleReason: "TalkBack の読み上げがタスクに沿っているかは実機確認が必要。",
      guardrails: [
        "fontScale 拡大時に固定高さで切らない。",
        "アイコンには contentDescription を付け、装飾は null にする。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の結合セマンティクス",
        source: `Row(
  Modifier
    .heightIn(min = 48.dp)
    .semantics(mergeDescendants = true) { role = Role.Button }
    .clickable(onClick = onSelect)
) {
  Text(title, style = MaterialTheme.typography.titleMedium)
  Text(priceText, style = MaterialTheme.typography.bodyMedium)
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "WCAG 2.2 AA を下限にし、キーボードだけで主要タスクを完了できるようにする。",
        "見出し、ランドマーク、名前・役割・値を HTML の意味で渡す。",
      ],
      constraints: [
        "カスタム部品はフォーカスと名前を自前で再実装しなければならない。",
        "コントラスト不足の薄いグレーは、デスクトップでも読めない。",
      ],
      interactions: ["Tab / Shift+Tab / Enter / Space で操作できる。", "フォーカスが見える。"],
      detectionNotes: "axe-core と Playwright でコントラスト、名前、フォーカスを検査する。",
      sourceIds: ["wcag-22", "wcag-name-role-value", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "拡大、狭い幅、タッチが同時に起きても情報が残る。",
        "hover に依存した説明を置かない。",
      ],
      constraints: ["ピンチズームを禁止しない。", "ターゲットサイズの下限を守る。"],
      interactions: [
        "スクリーンリーダーのスワイプ操作でも順序が分かる。",
        "タップ領域同士が近すぎない。",
      ],
      detectionNotes: "390px と 200% zoom の Playwright、axe-core を使う。",
      sourceIds: ["wcag-22", "wcag-resize-text", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "Dynamic Type と VoiceOver を後付けではなく初期設計に含める。",
        "44×44 pt の操作領域を守る。",
      ],
      constraints: [
        "固定フォントサイズと lineLimit(1) は拡大時に欠損を生む。",
        "色だけで状態を伝えない。",
      ],
      interactions: [
        "VoiceOver のスワイプ順が視覚順と合う。",
        "結合した要素は1フォーカスで意味が完結する。",
      ],
      detectionNotes: "Accessibility Audit と最大 Dynamic Type の UI テストを使う。",
      sourceIds: ["apple-hig-accessibility", "apple-hig-typography"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "TalkBack とフォントスケールを初期設計に含める。",
        "48×48 dp のタッチターゲットを守る。",
      ],
      constraints: [
        "contentDescription の欠落と、意味のない説明の両方に注意する。",
        "コントラストは通常テキスト 4.5:1 を目安にする。",
      ],
      interactions: ["Compose の semantics で役割を渡す。", "装飾アイコンは読み上げから外す。"],
      detectionNotes: "Compose の accessibility checks、Lint、Accessibility Scanner を使う。",
      sourceIds: ["android-a11y-apps", "android-compose-a11y", "material-3-accessibility"],
    },
  },
  checklist: [
    "文字サイズを特大にしたとき、固定高さや1行切り捨てで重要な情報が欠損していないか。",
    "エラー・選択中・リンクなどの状態変化が色だけに依存していないか。",
    "アイコンのみのボタンに意味のある名前があり、カード内の要素が適切にまとまっているか。",
  ],
  relatedThemeIds: ["01", "05", "09", "37"],
  sourceIds: [
    "wcag-22",
    "apple-hig-accessibility",
    "android-a11y-apps",
    "material-3-accessibility",
  ],
} satisfies CompleteTheme;
