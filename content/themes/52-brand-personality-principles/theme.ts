import type { CompleteTheme } from "../../../schema/theme";

const SWIFT_SPECTRUM = `import CoreGraphics

/// 4軸の立ち位置。各値は -1.0（左の極）から +1.0（右の極）。
/// このページの -2〜+2 は、2 で割ってから入れる。
struct BrandPersonalitySpectrum {
    /// -1 フォーマル … +1 カジュアル
    var formalToCasual: Double
    /// -1 静か … +1 活発
    var quietToLively: Double
    /// -1 安心 … +1 先進
    var safeToAdvanced: Double
    /// -1 実務 … +1 遊び心
    var practicalToPlayful: Double

    private func clamp(_ value: Double) -> Double {
        min(1, max(-1, value))
    }

    /// 0（左寄り）〜 1（右寄り）
    private func unit(_ value: Double) -> Double {
        (clamp(value) + 1) / 2
    }

  /// 人格から初期トークンを決める。最終判断ではなく、逸脱を見る基準線。
    func baselineTokens() -> DesignTokens {
        let casual = unit(formalToCasual)
        let lively = unit(quietToLively)
        let advanced = unit(safeToAdvanced)
        let playful = unit(practicalToPlayful)

        let radius = 6 + 10 * (0.65 * casual + 0.35 * playful) - 4 * advanced
        let chroma = 0.08 + 0.08 * lively - 0.03 * advanced
        let spring = 0.22 + 0.28 * (0.5 * lively + 0.5 * playful)
        let tint = 0.04 + 0.10 * casual

        return DesignTokens(
            cornerRadius: CGFloat(max(2, radius)),
            accentChroma: min(0.18, max(0.06, chroma)),
            springResponse: spring,
            surfaceTintRatio: tint
        )
    }
}`;

export const theme = {
  id: "52",
  slug: "52-brand-personality-principles",
  status: "complete",
  category: "visual-brand",
  title: {
    ja: "ブランド人格とデザイン原則の決め方",
    en: "Brand Personality & Design Principles",
  },
  summary:
    "ブランド色を決める前に、利用の瞬間の感情からブランド人格を具体化し、This-Not-That と4軸スペクトラムで UI トークンへ翻訳する方法を学びます。Phase 9 ではテーマ37（制約レイアウト）のあと、テーマ51（ブランドカラー）とテーマ38（配色展開）の前段として位置づけます。",
  tldr: {
    lead: "ブランド人格は詩的なブレストではない。利用の瞬間の感情から逆算し、UI トークンへ翻訳する",
    body: "使う人がその画面を開いた瞬間の感情を先に特定し、「〜だが、〜ではない」で輪郭を鋭くし、4軸スペクトラムに置いて、色・角丸・書体・モーション・コピーという具体的なトークンへ直接翻訳します。テーマ51でブランド色を絞り、テーマ38で配色システムへ展開する、その手前の工程です。",
  },
  sharedPrinciples: [
    "人格は「おしゃれ」「使いやすい」など誰でも肯定する形容詞で止めない。This-Not-That を3組書く。",
    "4軸スペクトラムは少なくとも1軸を端に寄せ、真ん中だらけの平均人格にしない。",
    "角丸・彩度・モーション・コピーの調子を、同じ人格のトークン翻訳表と照合する。",
    "色の選定そのものはテーマ51、配色展開はテーマ38で行う。ここでは人格と原則を先に固定する。",
  ],
  termIds: [
    "emotion-led-brand-personality",
    "this-not-that-matrix",
    "personality-tone-spectrum",
    "user-emotional-context",
    "design-principles-product",
    "tone-and-manner-voice",
    "principle-token-mapping",
  ],
  demos: [
    {
      id: "personality-compare",
      title: "具体例① 曖昧な形容詞と This-Not-That の比較",
      caption:
        "Before / After を切り替え、同じ確認画面で人格が割れる問題と、境界線のある人格の差を比べられます。",
      file: "demos/PersonalityCompareDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "personality-translate",
      title: "具体例② 人格から UI へのリアルタイム翻訳",
      caption:
        "誠実・温かみ・先進の3人格を切り替え、カード・4軸・This-Not-That・トークン値が一緒に変わることを確認できます。",
      file: "demos/PersonalityTranslatorDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "「誠実」「温かみ」「モダン」と言われても、それが角丸や文言のどこに出るか分からないと、色の候補も選べず、画面ごとに人格が割れます。",
    cognitiveOrStructural:
      "人は抽象的な形容詞を、各自の経験から視覚（角丸・色・密度）と言葉（丁寧さ・くだけ具合）に翻訳します。共有の境界がないと、同じブリーフから別々の UI が出ます。",
    whyItSolves:
      "利用の瞬間の感情→4軸→This-Not-That→トークン翻訳の順で下ろすと、レビューで「この角丸はこの人格か」を確かめられ、テーマ51以降の色選定も同じ基準で進められます。",
    practicalPrinciples:
      "感情文脈を一文で書き、4軸を -2〜+2 で置き、This-Not-That を3組、トークン表に radius・chroma・motion・コピー調子を書く。",
  },
  engineering: {
    conclusion:
      "ブランド人格そのものは機械では決められない。決めた4軸から初期トークンを出し、逸脱を CI で検知することはできる。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "角丸のばらつき",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright computed style", "Swift BrandPersonalitySpectrum"],
        notes: "基準半径から ±2px を超える部品を拾う。",
      },
      {
        target: "彩度の範囲",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "OKLCH パース"],
        notes: "人格から出した accent chroma 帯からの逸脱。",
      },
      {
        target: "アニメーション時間",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint transition-duration", "iOS spring 帯"],
        notes: "静かな人格に跳ねる動きを検知。",
      },
      {
        target: "コピーの禁止語",
        detect: "possible",
        autofix: "impossible",
        tools: ["i18n lint", "PR コピー辞書"],
        notes: "誠実人格への「しちゃお」など。",
      },
      {
        target: "顧客の言葉にならない不安",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザーインタビュー"],
        notes: "不安は画面の値に現れない。",
      },
      {
        target: "文化的な信頼・創業者のビジョン",
        detect: "impossible",
        autofix: "impossible",
        tools: ["事業・戦略判断"],
        notes: "立ち位置は計測値ではなく意図の選択。",
      },
    ],
    rootCauses: [
      "人格を平均化するとどのプロダクトにも当てはまる無難な見た目になり、立ち位置が消える。",
      "利用の瞬間の感情はログや DOM から一意に読めない。",
      "「〜ではない」の境界は競合や作り手の意図で決まり、角丸だけでは復元できない。",
    ],
    realisticApproach:
      "BrandPersonalitySpectrum で baselineTokens を生成し、角丸・chroma・motion の逸脱を CI で止める。人格の正しさはヒューリスティック評価と対話で確認する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Stylelint", "Playwright", "axe-core"],
      impossibleReason: "どの立ち位置が事業上正しいかは DOM からは分からない。",
      guardrails: [
        "人格ごとの radius・motion トークンを JSON で固定し、コンポーネントはトークンのみ参照する。",
        "コピー辞書で人格と矛盾する口調を PR lint する。",
      ],
      codeExample: {
        language: "css",
        title: "人格トークンを data 属性で切り替える例",
        source: `[data-personality="sincere"] {
  --personality-radius: 6px;
  --personality-motion: 180ms;
}
[data-personality="warm"] {
  --personality-radius: 16px;
  --personality-motion: 320ms;
}
.confirm-card { border-radius: var(--personality-radius); }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "axe-core"],
      impossibleReason: "狭い画面でも同じ人格かは、優先して見せる情報次第。",
      guardrails: [
        "確認操作のコピーは人格トーン表と String キーを1対1で紐づける。",
        "prefers-color-scheme 両方でアクセントの彩度帯を検証する。",
      ],
      codeExample: {
        language: "html",
        title: "確認カードの人格スコープ",
        source: `<article class="confirm-card" data-personality="sincere">
  <p class="text-metadata">送金の確認</p>
  <p class="text-primary">山田さんへ</p>
  <button type="button" class="cta-primary">送金を確定する</button>
</article>`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftLint", "XCUITest", "Xcode Accessibility Audit"],
      impossibleReason: "Dynamic Type 後もどの文言を残すかは画面目的による。",
      guardrails: [
        "BrandPersonalitySpectrum.baselineTokens() を基準線にし、cornerRadius 逸脱を CI で拾う。",
        "borderedProminent の乱用を人格のフォーマル度と照合する。",
      ],
      codeExample: {
        language: "swift",
        title: "BrandPersonalitySpectrum",
        source: SWIFT_SPECTRUM,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["detekt", "Compose UI Test", "Accessibility Scanner"],
      impossibleReason: "Dynamic Color とブランド色の合成で意図とズレることがある。",
      guardrails: [
        "ShapeScheme の corner を人格トークンと1対1で対応させる。",
        "strings.xml を人格別禁止語で lint する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "人格から Shape トークンへ",
        source: `data class PersonalityTokens(
  val corner: Dp,
  val spring: Duration,
  val accentChroma: Float,
)

fun BrandPersonalitySpectrum.toTokens(): PersonalityTokens = …`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "広い画面でも1セクションの focal は1つ。人格の静けさは余白密度で示す。",
        "hover は補助。人格のコピー調子は初期表示で伝わること。",
      ],
      constraints: [
        "複数の角丸スケールが同時に見えると人格が割れる。",
        "グラデーションのみが「先進」に見えるパターンを避ける。",
      ],
      interactions: [
        "タブ・セグメントは人格ごとのラベルと tone を揃える。",
        "破壊的操作のコピーも tone-and-manner 表に載せる。",
      ],
      detectionNotes:
        "Playwright で3人格のデモを切り替え、computed radius と axe contrast を確認。",
      sourceIds: ["material-3", "nng-heuristics", "wcag-contrast-minimum"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "狭い幅では確認コピーと主 CTA が先に見える。",
        "話し言葉に寄せすぎないか、This-Not-That で上限を決める。",
      ],
      constraints: ["片手操作で確認カードが読める行長とコントラスト。"],
      interactions: ["Bottom sheet の文言も同じ人格トーンにする。"],
      detectionNotes: "390px・light/dark でデモの Before/After を axe 走査。",
      sourceIds: ["wcag-contrast-minimum", "material-3"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "baselineTokens の cornerRadius を SwiftUI 形状に反映する。",
        "シートとアラートのコピーを VoiceOver で人格と一致させる。",
      ],
      constraints: ["Increase Contrast でも人格の枠線意図が残ること。"],
      interactions: ["borderedProminent は主操作のみ。副操作は bordered。"],
      detectionNotes: "BrandPersonalitySpectrum ユニットテストと UI スナップショット。",
      sourceIds: ["apple-hig-typography", "material-3"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material shape・motion を人格トークン表にマッピングする。",
        "Filled ボタンは主操作のみ。トーンは strings で固定。",
      ],
      constraints: ["Dynamic Color オン時も error と brand accent の役割を混同しない。"],
      interactions: ["Snackbar の文言を personality lint の対象に含める。"],
      detectionNotes: "Compose UI Test で3人格の角丸とラベルを切り替え。",
      sourceIds: ["material-3", "android-a11y-apps", "wcag-contrast-minimum"],
    },
  },
  checklist: [
    "人格が「おしゃれ」「使いやすい」「モダン」で止まっていないか。This-Not-That が3組あるか。",
    "4軸の位置が利用の瞬間の感情から説明できるか。全軸が0に集まっていないか。",
    "角丸・彩度・モーション・コピーの調子がトークン翻訳と一致しているか。色選定はテーマ51、展開はテーマ38で行う。",
  ],
  relatedThemeIds: ["37", "51", "38", "05", "15"],
  sourceIds: ["material-3", "nng-heuristics", "wcag-contrast-minimum", "apple-hig-typography"],
} satisfies CompleteTheme;
