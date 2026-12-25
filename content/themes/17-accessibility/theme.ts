import type { CompleteTheme } from "../../../schema/theme.ts";

export const theme = {
  id: "17",
  slug: "17-accessibility",
  titleJa: "アクセシビリティ",
  titleEn: "Accessibility",
  phase: 4,
  status: "complete",
  summary:
    "視覚・運動・認知の多様性に関わらず誰もが操作できるプロダクトを作るための WCAG、文字拡大、スクリーンリーダー設計。",
  tldr: {
    lead: "アクセシビリティは特別な人向けの追加機能ではなく、設計品質の土台",
    body: "コントラスト比（WCAG AA 4.5:1）、十分なタップ領域、文字拡大への追従、意味のある読み上げを満たす設計は、屋外の日差しや片手操作など全員の日常的な制約も同時に解きます。",
  },
  glossaryIds: [
    "wcag",
    "dynamic-type",
    "voiceover",
    "talkback",
    "contrast-ratio",
    "semantic-group",
    "curb-cut",
    "font-scale",
    "touch-target",
  ],
  demos: [
    {
      id: "a11y-type-scale",
      title: "文字拡大と読み上げ",
      description: "文字サイズ 100/135/175% を切り替え、固定高さの破綻と読み上げの差を比べる。",
    },
  ],
  problem:
    "「健康な20代が明るい室内で標準文字サイズで見る」前提の設計は多くの人を締め出します。薄いグレー文字、固定高さの行、ラベルのないアイコンボタンは、視覚特性や屋外・満員電車といった環境ですぐ使えなくなります。",
  mechanism:
    "色だけに頼らず「色＋アイコン＋テキスト」で伝えることで色覚多様性に対応でき、画面要素に正しい役割と自然な読み上げ順を与えることで、視覚なしでも情報の階層を頭の中に再構成できます。",
  whyItWorks:
    "OS やブラウザの標準機能（文字拡大、セマンティックな役割、最小タップ領域）に乗るだけで、拡大表示でもスクリーンリーダーでも破綻しない堅牢な UI になります。",
  principles: [
    "デザイン段階で最大文字サイズの崩れ方を検証する。",
    "色だけで状態（成功/エラー/選択中）を伝えない。",
    "リリース前にスクリーンリーダーをオンにして主要タスクを通す。",
  ],
  engineering: {
    conclusion:
      "自動チェックで検知できるのは一部。コントラスト比・タップ領域・ラベル欠落は CI で拾えるが、読み上げ文言が自然か、フォーカス順序がタスクに合うか、文字拡大時に意味が残るかは人間と実機検証が必須。",
    checks: [
      {
        target: "テキストと背景のコントラスト比",
        detect: "possible",
        autofix: "impossible",
        means: "axe-core / Accessibility Audit / Accessibility Scanner",
      },
      {
        target: "タップ領域の下限未満",
        detect: "possible",
        autofix: "partial",
        means: "hit region 監査と UI テスト",
      },
      {
        target: "画像・アイコンのラベル未設定",
        detect: "possible",
        autofix: "impossible",
        means: "axe-core / Lint / Audit",
      },
      {
        target: "読み上げの自然さ・フォーカス順",
        detect: "impossible",
        autofix: "impossible",
        means: "実機で聴いて判断する",
      },
    ],
    rootCauses: [
      "「ラベルがある」ことと「意味が通じる」ことは別で、無意味な文字列でも機械は合格と誤判定しうる。",
      "自動コントラスト補正で色を暗くすると、ブランドトーンや視覚的階層が崩れることがある。",
      "文字拡大時に縦積みへ変えるか要素を省略するかは、その画面で最優先すべき情報次第で決まる。",
    ],
    solution:
      "下限ルールは CI で守り、意味の通るラベル、フォーカス順、拡大時の情報優先度はデザインレビューと実機確認で担保する。",
  },
  platforms: {
    "web-desktop": {
      applicability: "applicable",
      role: "core",
      principles: [
        "キーボードだけで主要タスクを完了でき、フォーカスが見えること。",
        "200% 拡大でも情報が欠けないこと。",
      ],
      constraints: [
        "WCAG 2.2 AA を下限とする。通常テキストのコントラストは 4.5:1。",
        "アイコンボタンにはアクセシブルな名前を付ける。",
      ],
      interactions: [
        "フォーカス順は視覚順と一致させる。",
        "色だけでエラーを示さず、テキストを併記する。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["axe-core", "Playwright", "eslint-plugin-jsx-a11y"],
        notes: "名前・コントラスト・フォーカス可視は検知できる。読み上げの自然さは人が聴く。",
      },
      guardrails: [
        "インタラクティブ要素はネイティブの button / a を使う。",
        "prefers-reduced-motion を尊重する。",
      ],
      codeExample: {
        language: "html",
        title: "名前とキーボード操作を持つボタン",
        code: `<button type="button" aria-describedby="plan-price">
  年額プレミアムプランを選択
</button>
<p id="plan-price">¥9,800/年</p>`,
      },
    },
    "web-mobile": {
      applicability: "applicable",
      role: "core",
      principles: [
        "拡大と狭い幅が同時に起きても、主要情報が切れないこと。",
        "タップ領域を十分に取り、隣接ターゲットを離す。",
      ],
      constraints: [
        "WCAG 2.5.8 の最小ターゲット 24 CSS px。主要操作はより大きくする。",
        "ピンチズームを user-scalable=no で禁止しない。",
      ],
      interactions: [
        "スクリーンリーダーのスワイプ順が視覚順とずれないこと。",
        "hover でしか出ない説明を置かない。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["axe-core", "Playwright 390px"],
        notes: "ターゲットサイズとコントラストは測れる。実機の VoiceOver/TalkBack 確認は別途必要。",
      },
      guardrails: [
        "viewport で maximum-scale=1 を指定しない。",
        "固定高さの行に重要な文言を閉じ込めない。",
      ],
      codeExample: {
        language: "css",
        title: "拡大しても切れない行",
        code: `.plan-row {
  min-height: 44px;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
.plan-row .title { flex: 1 1 12rem; }`,
      },
    },
    ios: {
      applicability: "applicable",
      role: "core",
      principles: [
        "Dynamic Type の Text Style を使い、Accessibility サイズでは横並びを縦積みへ切り替える。",
        "VoiceOver ではカードを combine し、意味のある label と hint を付ける。",
      ],
      constraints: [
        "固定 height ではなく minHeight 44 pt。",
        "lineLimit(1) で主要情報を切らない。",
      ],
      interactions: [
        "VoiceOver のスワイプ回数を減らし、1フォーカスで操作が完結するようにする。",
        "色だけに依存する状態表示を避ける。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Accessibility Audit", "XCUITest", "SwiftLint"],
        notes: "ラベル欠落とヒット領域は拾える。文言の自然さは実機で聴く。",
      },
      guardrails: [
        "アイコンボタンに accessibilityLabel を必須にする。",
        "dynamicTypeSize.isAccessibilitySize でレイアウトを切り替える。",
      ],
      codeExample: {
        language: "swift",
        title: "Dynamic Type と VoiceOver を両立する行",
        code: `let layout = dynamicTypeSize.isAccessibilitySize
  ? AnyLayout(VStackLayout(alignment: .leading, spacing: 6))
  : AnyLayout(HStackLayout(alignment: .center, spacing: 12))

Button(action: onSelect) {
  layout {
    Text(title).font(.headline)
    Spacer(minLength: 0)
    Text(priceText).font(.subheadline).foregroundStyle(.secondary)
  }
  .frame(minHeight: 44)
}
.accessibilityElement(children: .combine)
.accessibilityLabel("\\(title)、\\(priceText)")
.accessibilityHint("ダブルタップでプランを選択します")`,
      },
    },
    android: {
      applicability: "applicable",
      role: "core",
      principles: [
        "フォントスケール拡大時に折り返し、固定高さで切らない。",
        "TalkBack 向けに contentDescription と Role を付ける。",
      ],
      constraints: ["タップ領域 48×48 dp。", "コントラストは通常テキスト 4.5:1 を目安にする。"],
      interactions: ["装飾アイコンは読み上げから外す。", "色だけでエラーを示さない。"],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Compose UI Test", "Accessibility Scanner", "Android Lint", "detekt"],
        notes: "contentDescription 欠落は検知できる。意味の通る文言かは人が確認する。",
      },
      guardrails: [
        "Icon には contentDescription を必須にし、装飾なら null を明示する。",
        "height 固定ではなく heightIn(min=) を使う。",
      ],
      codeExample: {
        language: "kotlin",
        title: "読み上げと最小高さを持つ行",
        code: `Row(
  modifier = Modifier
    .fillMaxWidth()
    .heightIn(min = 48.dp)
    .semantics(mergeDescendants = true) {
      contentDescription = "$title、$price"
      role = Role.Button
    }
    .clickable(onClick = onSelect),
) {
  Text(title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
  Text(price, style = MaterialTheme.typography.bodyMedium)
}`,
      },
    },
  },
  checklist: [
    "文字サイズを特大にしたとき、固定高さや1行切り捨てで重要な情報が欠損していないか。",
    "エラー・選択中・リンクなどの状態変化が色だけに依存していないか。",
    "アイコンのみのボタンに意味のある名前があり、カード内の要素が適切にグルーピングされているか。",
  ],
  relatedThemeIds: ["01", "09", "37"],
  sourceIds: ["wcag-22", "wcag-contrast", "wcag-resize-text", "apple-hig-a11y", "android-a11y"],
} as const satisfies CompleteTheme;
