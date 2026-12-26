import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "34",
  slug: "34-edge-cases-i18n",
  status: "complete",
  category: "systems-quality",
  title: {
    ja: "レスポンシブ・国際化・極端なデータへの耐性",
    en: "Edge Cases & i18n",
  },
  summary:
    "長い訳文、空データ、右から左に読む言語、大きな数字や文字サイズでも意味が残る UI を、固定レイアウトとの比較で設計する方法を学びます。",
  tldr: {
    lead: "理想的なサンプルではなく、入りうる最も厳しいデータで画面を確かめる",
    body: "短い日本語タイトルで整って見える画面も、長い複合語・空項目・RTL・最大文字サイズでは崩れます。幅や高さを固定せず、伸び・折り返し・並び替えで吸収する構造が耐性になります。",
  },
  sharedPrinciples: [
    "画面ごとに最長訳文・空・0・RTL・最大文字サイズを標準プレビューに含める。",
    "固定幅と nowrap を本文に使わず、収まらなければ縦積みか全文を読める手段を用意する。",
    "0件は意味のある言葉に言い換え、空欄は代替ラベルを置く。",
    "方向を持つアイコンだけ RTL で反転し、装飾は盲目に反転しない。",
  ],
  termIds: [
    "i18n-l10n",
    "text-expansion",
    "rtl-layout-mirror",
    "edge-case-stress",
    "empty-state-copy",
    "pseudolocalization",
    "stress-preview-matrix",
  ],
  demos: [
    {
      id: "edge-cases",
      title: "具体例：レシピカードのストレスデータ Before / After",
      caption:
        "通常・長文・空・RTL のデータを切り替え、固定レイアウトと適応レイアウトの差を比べられます。",
      file: "demos/EdgeCasesDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "モックには短い名前と適度な数字が入りがちで、本番や他言語・大きな文字サイズで初めて文字が切れたり意味が欠けたりします。",
    cognitiveOrStructural:
      "固定した寸法と折り返し禁止は、想定した内容の長さにしか合いません。物理座標の左右指定は、読む方向が逆の言語で順序を壊します。",
    whyItSolves:
      "折り返し・縦方向の伸長・収まらないときの縦積み・RTL のミラーリングで、想定外の長さや方向でも情報と操作が残ります。",
    practicalPrinciples:
      "ストレスプレビュー条件を PR の必須添付にし、通常データだけでは完成とみなしません。テーマ37が入れ物の幅なら、ここでは中身の長さへの耐性を設計します。",
  },
  engineering: {
    conclusion: "はみ出しや欠けは自動で見つけやすいが、省略が許容かどうかは意味を読む必要がある。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "文字のはみ出し・要素の重なり",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright スナップショット", "overflow 検査"],
        notes: "複数条件の描画で見つけられる。",
      },
      {
        target: "翻訳キーの欠落・未翻訳文字列",
        detect: "possible",
        autofix: "impossible",
        tools: ["i18n キー抽出", "CI 差分"],
        notes: "キーの有無は分かる。訳の質は別問題。",
      },
      {
        target: "固定幅・折り返し禁止の指定",
        detect: "partial",
        autofix: "partial",
        tools: ["Stylelint", "SwiftLint", "detekt"],
        notes: "意図的な省略との区別が難しい。",
      },
      {
        target: "RTL で方向アイコンが反転しているか",
        detect: "partial",
        autofix: "partial",
        tools: ["dir=rtl の E2E", "Android layoutDirection"],
        notes: "反転すべきかはアイコンの意味による。",
      },
      {
        target: "省略や代替文言が文脈として適切か",
        detect: "impossible",
        autofix: "impossible",
        tools: ["コンテンツレビュー"],
        notes: "利用者の目的に依存する。",
      },
    ],
    rootCauses: [
      "言語×文字サイズ×幅×データ量の組み合わせは膨大で、全網羅は現実的でない。",
      "省略されていても詳細画面で全文を読めるなら許容される場合がある。",
      "翻訳の自然さや文化差は機械には判定できない。",
    ],
    realisticApproach:
      "ストレスフィクスチャと複数幅の描画検査ではみ出しを止め、代替文言と RTL はレビューとチェックリストで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 疑似ローカライズ", "axe-reflow", "Stylelint"],
      impossibleReason: "省略が問題かどうかは情報設計の判断。",
      guardrails: [
        "論理プロパティ（margin-inline 等）と dir 属性で RTL を支える。",
        "min-width: 0 と overflow-wrap: anywhere で長い単語を折り返す。",
      ],
      codeExample: {
        language: "css",
        title: "長文と RTL",
        source: `[dir="rtl"] .card { text-align: start; }
.title { min-width: 0; overflow-wrap: anywhere; white-space: normal; }
.actions { display: flex; flex-wrap: wrap; gap: var(--space-8); }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 320px", "長文フィクスチャ"],
      impossibleReason: "縦積み後の読み順の優先度は内容次第。",
      guardrails: [
        "320px と長文を重ねたスクリーンショットを PR に含める。",
        "数値は Intl.NumberFormat で桁区切りする。",
      ],
      codeExample: {
        language: "javascript",
        title: "空とゼロの表示",
        source: `const savedLabel =
  count === 0 ? t("recipe.notSavedYet") : t("recipe.savedCount", { count });`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Pseudolocalization", "Dynamic Type 最大 Preview", "XCUITest RTL"],
      impossibleReason: "String Catalog の文脈は翻訳者判断が必要。",
      guardrails: [
        "lineLimit を固定せず fixedSize(horizontal: false, vertical: true) で伸ばす。",
        "ViewThatFits で横並びが収まらなければ縦積みにする。",
      ],
      codeExample: {
        language: "swift",
        title: "空データと RTL Preview",
        source: `Text(title.isEmpty ? String(localized: "タイトル未設定") : title)
  .fixedSize(horizontal: false, vertical: true)
#Preview("RTL") { Card().environment(\\.layoutDirection, .rightToLeft) }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test fontScale", "LayoutDirection.Rtl", "疑似ローカライズ"],
      impossibleReason: "翻訳の長さと敬語の選択は自動化できない。",
      guardrails: [
        "FlowRow / Column で収まらない操作を折り返す。",
        "空文字にはプレースホルダー文言を stringResource で出し分ける。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の RTL と長文",
        source: `CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
  FlowRow {
    Text(title, modifier = Modifier.weight(1f, fill = false))
    FilledTonalButton(onClick = onSave) { Text(stringResource(R.string.save)) }
  }
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "dir と :dir() で RTL の並びとアイコン反転を制御する。",
        "表組みやカードは max-width と折り返しで長文を吸収する。",
      ],
      constraints: [
        "物理の left/right 指定は RTL で読み順を壊す。",
        "WCAG Reflow は 320 CSS px でも横スクロールなしを求める。",
      ],
      interactions: [
        "キーボードフォーカス順が論理順序と一致する。",
        "長い見出しでもリンクとボタンが欠けない。",
      ],
      detectionNotes: "Playwright で en / de / ar のフィクスチャと 1280px・320px を描画する。",
      sourceIds: ["wcag-reflow", "mdn-container-queries", "apple-hig-typography"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "狭い幅では操作を縦積みに回し、長文タイトルを全文表示する。",
        "空状態は次の行動を示すコピーにする。",
      ],
      constraints: [
        "320px と長い複合語が重なると横スクロールが出やすい。",
        "ブラウザの文字拡大と狭い幅が同時に起きる。",
      ],
      interactions: [
        "RTL でも親指ゾーンの主要操作が届く。",
        "桁の大きい数値がレイアウトを押し広げない。",
      ],
      detectionNotes: "疑似ローカライズ文字列で 320px / 390px を検査する。",
      sourceIds: ["wcag-reflow", "wcag-resize-text"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "String(localized:) と可変行数で訳文の膨張を受け止める。",
        "Preview で RTL と Dynamic Type 最大を常設する。",
      ],
      constraints: [
        "German など長い単語は折り返し設定がないとはみ出す。",
        "空のオプショナルは UI に穴を開ける。",
      ],
      interactions: [
        "VoiceOver が空状態の代替文言を読む。",
        "RTL で戻る矢印が進行方向と一致する。",
      ],
      detectionNotes: "Xcode Preview 行列と Accessibility サイズのスナップショットを使う。",
      sourceIds: ["apple-hig-typography", "apple-hig-layout"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Compose の weight と wrap で長文とボタンを共存させる。",
        "plurals と stringResource で 0 件を自然な文にする。",
      ],
      constraints: [
        "フォントスケール拡大と RTL が同時にかかることがある。",
        "巨大な数値はフォーマットしないと幅を超える。",
      ],
      interactions: [
        "TalkBack で長いタイトルが途中で打ち切られない。",
        "RTL で Scaffold のナビゲーションアイコンが反転する。",
      ],
      detectionNotes: "fontScale 2.0 と LayoutDirection.Rtl の UI Test を標準にする。",
      sourceIds: ["material-3-layout", "android-compose-a11y"],
    },
  },
  checklist: [
    "最長訳文・空データ・0件・RTL・最大文字サイズのプレビューまたはスクショが PR に含まれているか。",
    "固定幅と nowrap で本文を切り詰めていないか。収まらないときの縦積みか全文表示があるか。",
    "RTL と大きな文字サイズで、並び順・方向アイコン・タップ領域が崩れていないか。",
  ],
  relatedThemeIds: ["17", "18", "37", "33"],
  sourceIds: ["wcag-reflow", "wcag-resize-text", "apple-hig-typography", "material-3-layout"],
} satisfies CompleteTheme;
