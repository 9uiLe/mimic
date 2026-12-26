import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "01",
  slug: "01-visual-hierarchy",
  status: "complete",
  category: "visual-brand",
  title: { ja: "視覚的階層", en: "Visual Hierarchy" },
  summary:
    "画面を開いた瞬間に「どこを見て、次に何をすればいいか」を迷わせないための最も基礎的な設計技術。具体例・専門用語・認知メカニズム・自動化の限界までを整理します。",
  tldr: {
    lead: "全部を同じ強さで見せると、結果的に何も目立たない",
    body: "視覚的階層とは、情報の重要度を「サイズ・太さ・濃淡・余白」の物理的な強弱に変換し、ユーザーの視線を意図した順番に誘導する技術です。",
  },
  sharedPrinciples: [
    "優先度は Primary / Secondary / Tertiary の3段階に絞る。",
    "サイズだけで差をつけず、濃淡と余白を組み合わせる。",
    "1画面の主 CTA は原則1つにする。",
    "スクイントテストで、文字が読めなくても主役と主操作が分かるか確かめる。",
  ],
  termIds: [
    "visual-hierarchy",
    "focal-point",
    "scannability",
    "typographic-scale",
    "squint-test",
    "priority-tiers",
    "preattentive-processing",
  ],
  demos: [
    {
      id: "plan-card",
      title: "具体例① プラン確認カード（触って比較）",
      caption: "Before / After を切り替え、スクイントテストと4変数の個別トグルで差を体感できます。",
      file: "demos/PlanCardDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "activity-list",
      title: "具体例② 通知リスト（流し読みの差）",
      caption: "Primary・Secondary・Tertiary の3段階だけでスキャン速度が変わります。",
      file: "demos/ActivityListDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "機能や注釈が増えるたびに文字を大きくしたり枠で囲ったりすると、全要素が同じ視覚的重みになり、ユーザーは最初の1〜2秒で画面の目的を掴めず離脱や誤操作を起こします。",
    cognitiveOrStructural:
      "人間の視覚は左上から順に精読するのではなく、前注意的処理によって大きさ・明度差・色・位置・余白から無意識に重要度とグループを判定しています。",
    whyItSolves:
      "プロダクト上の重要度と視覚的な強さを一致させると、ユーザーは「どれが大事か」を頭で考えずに済むため、認知負荷が下がり次のアクションへ迷わず進めます。",
    practicalPrinciples:
      "優先度は3段階に絞ります。サイズだけで差をつけようとせず、文字の濃淡と余白を組み合わせ、1画面の主 CTA は原則1つにします。",
  },
  engineering: {
    conclusion:
      "部分的なルール違反の検知は可能だが、完全な自動検知・自動修正は不可能。トークン違反やコントラスト比などの下限ルールは自動化できますが、「この画面で何が一番重要であるべきか」はコード構造だけでは解けません。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "定義外フォントサイズ・生カラーコード",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "ESLint", "SwiftLint", "detekt"],
        notes: "トークン外の値は静的解析で拾える。",
      },
      {
        target: "文字と背景のコントラスト比（WCAG）",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe-core", "Accessibility Audit"],
        notes: "比は計算できるが、自動で色を変えると階層が崩れる。",
      },
      {
        target: "1画面内の Primary ボタン2個以上",
        detect: "possible",
        autofix: "impossible",
        tools: ["UI テスト", "コンポーネント検査"],
        notes: "強調ボタンの個数は数えられる。",
      },
      {
        target: "見出しと本文のサイズ比",
        detect: "possible",
        autofix: "impossible",
        tools: ["DOM / レイアウトスナップショット"],
        notes: "比率は測れるが、最適値は画面目的による。",
      },
      {
        target: "どの情報が最優先かの妥当性",
        detect: "impossible",
        autofix: "impossible",
        tools: ["人間によるタスク・事業文脈の判断"],
        notes: "AST や DOM に正解が存在しない。",
      },
      {
        target: "サイズ・色・余白・画像の総合バランス",
        detect: "impossible",
        autofix: "impossible",
        tools: ["視覚レビュー", "スクイントテスト"],
        notes: "非線形な見た目の強さは閾値化できない。",
      },
    ],
    rootCauses: [
      "意味的優先度の欠如：その画面で価格が最優先か警告が最優先かは、ビジネス目的とユーザー文脈で決まる。",
      "視覚的重みの非線形性：サイズ・太さ・色・余白・写真・周囲の密度が掛け合わさる。",
      "自動修正の安全性リスク：機械的に薄くすると、法的注意やエラーメッセージまで目立たなくなる。",
    ],
    realisticApproach:
      "完全自動化を目指す代わりに、デザインシステムの API 側で役割（Primary / Secondary / Tertiary）を型として強制し、エンジニアは「この要素はどの役割か」だけを決める。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "Playwright", "Stylelint", "ESLint"],
      impossibleReason: "どの見出しがこのページの主目的かは、DOM 構造だけでは決まらない。",
      guardrails: [
        "見出しレベルと視覚サイズを一致させ、見た目だけで階層を偽装しない。",
        "主ボタンは1画面に1つの filled スタイルに限定する。",
      ],
      codeExample: {
        language: "html",
        title: "役割をクラスで固定する Web 例",
        source: `<article class="plan">
  <p class="text-tertiary">Pro プラン（月額）</p>
  <p class="text-primary">¥1,200 / 月</p>
  <p class="text-secondary">クラウド同期・無制限プロジェクトが使えます。</p>
  <button class="cta-primary" type="button">Pro プランを開始する</button>
  <button class="cta-secondary" type="button">今はスキップする</button>
</article>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["axe-core", "Playwright 390px", "Lighthouse"],
      impossibleReason: "狭い画面では折り返しで階層が崩れるが、何を残すかは内容の優先度次第。",
      guardrails: [
        "狭い幅でも価格と主 CTA が最初のビューポートに残るようにする。",
        "hover に頼らず、サイズとコントラストだけで階層を成立させる。",
      ],
      codeExample: {
        language: "css",
        title: "モバイル幅でも主 CTA を一段強くする",
        source: `.text-primary { font-size: var(--type-h1-size); font-weight: var(--type-h1-weight); line-height: var(--type-h1-leading); letter-spacing: var(--type-h1-tracking); color: var(--color-ink); }
.text-secondary { font-size: var(--type-body-1-size); font-weight: var(--type-body-1-weight); line-height: var(--type-body-1-leading); letter-spacing: var(--type-body-1-tracking); color: var(--color-ink); }
.text-tertiary { font-size: var(--type-body-2-size); font-weight: var(--type-body-2-weight); line-height: var(--type-body-2-leading); letter-spacing: var(--type-body-2-tracking); color: var(--color-ink-tertiary); }
.cta-primary { background: var(--color-accent); color: var(--color-on-accent); min-height: 44px; }
.cta-secondary { background: transparent; color: var(--color-ink-secondary); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Xcode Accessibility Audit", "XCUITest", "SwiftLint"],
      impossibleReason: "Dynamic Type で拡大したあとも、何を Primary に残すかは画面目的による。",
      guardrails: [
        "Text の役割を headline / subheadline / caption に対応づける。",
        "borderedProminent は画面の主操作だけに使う。",
      ],
      codeExample: {
        language: "swift",
        title: "SwiftUI で役割を型にする",
        source: `enum TextHierarchy { case primary, secondary, tertiary }

extension Text {
  func hierarchy(_ level: TextHierarchy) -> some View {
    switch level {
    case .primary: font(.headline).foregroundStyle(.primary)
    case .secondary: font(.subheadline).foregroundStyle(.secondary)
    case .tertiary: font(.caption).foregroundStyle(.tertiary)
    }
  }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose UI Test", "Android Lint", "detekt"],
      impossibleReason: "Material の型スケールに乗せていても、どの情報が主役かはプロダクト判断。",
      guardrails: [
        "Typography トークンの title / body / label を役割に対応させる。",
        "Filled ボタンは主操作、Text / Outlined は副操作に使う。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose で役割をスタイルに対応させる",
        source: `@Composable
fun PlanPrice(price: String) {
  Text(price, style = MaterialTheme.typography.headlineMedium)
}

@Composable
fun PlanNote(note: String) {
  Text(note, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "広い画面でも視線の起点は1つにする。余白が増えても主役を散らさない。",
        "hover は補助であり、階層の本体はサイズ・コントラスト・余白で作る。",
      ],
      constraints: [
        "キーボードフォーカスが見えること。階層のためにフォーカスリングを消さない。",
        "本文の行長が長くなりすぎるとスキャナビリティが落ちる。",
      ],
      interactions: [
        "マウス利用者は hover で副次情報を足せるが、初期表示だけで主従が分かること。",
        "Tab 順は視覚的な読む順と大きくずらさない。",
      ],
      detectionNotes: "axe-core と Playwright でコントラスト、見出し順、主ボタンの個数を検査する。",
      sourceIds: ["nng-visual-hierarchy", "wcag-contrast-minimum", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "狭い幅では縦方向の階層が主になる。価格と主 CTA を最初の画面に残す。",
        "hover が使えないので、初期状態のコントラストだけで差をつける。",
      ],
      constraints: [
        "ブラウザ UI とアドレスバーで使える高さが変わる。",
        "タッチでは hover 前提の補足説明が届かない。",
      ],
      interactions: [
        "親指で押す主 CTA は十分なサイズとコントラストを持つ。",
        "副操作は視覚的に一段弱くする。",
      ],
      detectionNotes: "390px 幅の Playwright と axe-core で、折り返し後も主従が残るか確認する。",
      sourceIds: ["nng-visual-hierarchy", "mdn-hover", "wcag-reflow"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "HIG のタイポグラフィ階層（Large Title / Headline / Body / Caption）に乗せる。",
        "Dynamic Type で拡大しても Primary が Secondary より弱くならないようにする。",
      ],
      constraints: [
        "システムフォントと Dynamic Type を無視した固定サイズは階層を壊す。",
        "ナビゲーションバーのタイトルと画面内の主見出しが競合しないようにする。",
      ],
      interactions: [
        "主操作は borderedProminent、副操作は bordered などスタイルで差をつける。",
        "VoiceOver の読み上げ順も視覚階層と揃える。",
      ],
      detectionNotes: "Accessibility Audit と Dynamic Type 最大サイズの UI テストを使う。",
      sourceIds: ["apple-hig-typography", "apple-hig-layout", "apple-hig-buttons"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material 3 の type scale と color role で階層を作る。",
        "FAB や Filled ボタンなど、強調度の高い部品を増やしすぎない。",
      ],
      constraints: [
        "フォントスケール拡大時も、見出しと本文の差が残ること。",
        "Dynamic Color でもコントラスト下限を割らない。",
      ],
      interactions: [
        "TalkBack のフォーカス順を視覚の読む順に合わせる。",
        "主要アクションは Filled、補助は Text / Outlined にする。",
      ],
      detectionNotes: "Compose UI Test、Android Lint、Accessibility Scanner を使う。",
      sourceIds: ["material-3", "android-a11y-apps", "android-compose-a11y"],
    },
  },
  checklist: [
    "画面をぼかして見たとき、最初に目が止まる場所と押すべきボタンが1秒でわかるか。",
    "画面内のテキストの強さが Primary / Secondary / Tertiary の3段階に収まっているか。",
    "同じ画面に強い塗りつぶしボタンが2つ以上並んで奪い合っていないか。",
  ],
  relatedThemeIds: ["02", "04", "05", "17"],
  sourceIds: ["nng-visual-hierarchy", "wcag-contrast-minimum", "apple-hig-layout", "material-3"],
} satisfies CompleteTheme;
