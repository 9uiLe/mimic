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
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
    },
    "web-mobile": {
      status: "applies",
      role: "core",
    },
    ios: {
      status: "applies",
      role: "core",
    },
    android: {
      status: "applies",
      role: "core",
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
