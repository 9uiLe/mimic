import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "37",
  slug: "37-constraint-layout-responsive",
  status: "complete",
  category: "visual-brand",
  title: {
    ja: "制約ベースレイアウトとレスポンシブ設計",
    en: "Constraint Layout & Responsive Design",
  },
  summary:
    "要素に座標ではなく「内容に合わせる」「親を埋める」という関係を与え、画面幅や文字サイズが変わっても崩れないレイアウトを組み立てる方法を学びます。",
  tldr: {
    lead: "位置と寸法を数値で置かず、要素同士の関係（Hug・Fill・優先度）で決める",
    body: "固定幅や絶対座標で組んだ画面は、デザインした端末の幅でしか正しく見えません。Hug・Fill・優先度・Reflow という制約を与えると、狭い画面でも広い画面でも同じ意図が保たれます。",
  },
  sharedPrinciples: [
    "各要素が Hug / Fill / Fixed のどれかを仕様として書く。",
    "幅が足りないときに先に縮む要素と、縦積みへ切り替える条件を決める。",
    "広い画面では最大幅を設け、行が長くなりすぎないようにする。",
    "最小幅、標準、広い画面、最大文字サイズ、キーボード表示中を確認する。",
  ],
  termIds: [
    "constraint-layout",
    "hug-fill-fixed",
    "chcr",
    "reflow",
    "breakpoint",
    "safe-area",
    "container-query",
  ],
  demos: [
    {
      id: "constraint-card",
      title: "具体例：画面幅を切り替える Before / After デモ",
      caption:
        "320 / 390 / 640px 相当と Before / After を切り替え、固定幅と制約レイアウトの差を比べられます。",
      file: "demos/ConstraintCardDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "デザインカンプは一つの端末幅で作られがちです。その座標と幅のまま実装すると、小さい端末でははみ出し、広い画面では空白が残り、文字拡大でも同じ崩れが起きます。",
    cognitiveOrStructural:
      "「幅 360px」は一つの状態の結果を記録しているだけです。Hug・Fill・優先度・最小幅・最大幅は、幅が変わったときに何を計算し直すかという規則です。",
    whyItSolves:
      "余りは Fill が吸収し、不足は優先度の低い要素から縮むか折り返します。収まらなければ縦積みへ切り替え、広い画面では最大幅で読みやすさを守ります。",
    practicalPrinciples:
      "コンポーネントごとに Hug / Fill / Fixed、最小最大幅、縮む順番、縦積み条件を書きます。テーマ34がデータの長さへの耐性なら、ここでは入れ物の幅への耐性を設計します。",
  },
  engineering: {
    conclusion:
      "はみ出しや重なりは複数の幅で自動検出できるが、「どの要素が伸びるべきか」は意図を読まないと決められない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "画面外へのはみ出し・要素の重なり",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright 複数幅", "スナップショット"],
        notes: "描画すれば見つけられる。",
      },
      {
        target: "ボタン文字の欠け・省略",
        detect: "possible",
        autofix: "partial",
        tools: ["スクリーンショット", "テキスト overflow 検査"],
        notes: "縦積みか文言短縮かは設計判断。",
      },
      {
        target: "固定幅・絶対座標の指定",
        detect: "partial",
        autofix: "partial",
        tools: ["Stylelint", "コードレビュー"],
        notes: "アイコンなど固定が正しい場合と区別しにくい。",
      },
      {
        target: "余った空白が不自然か",
        detect: "impossible",
        autofix: "impossible",
        tools: ["視覚レビュー"],
        notes: "意図した間か伸び損ねかは見た目の判断。",
      },
      {
        target: "縦積みへ切り替える幅が適切か",
        detect: "impossible",
        autofix: "impossible",
        tools: ["情報の優先順位の判断"],
        notes: "内容の重要度と読み順による。",
      },
    ],
    rootCauses: [
      "同じ固定幅でも、アバターのように固定が正しい要素と、本文のように伸びるべき要素がある。",
      "幅・文字サイズ・言語・キーボード・向きの組み合わせは多く、全条件の描画は現実的でない。",
      "崩れずに表示されていても、間延びや読み順の変化は人が見て判断する必要がある。",
      "自動の折り返しや縮小が、情報の優先順位を壊すことがある。",
    ],
    realisticApproach:
      "複数幅の描画検査ではみ出しを止め、要素ごとの Hug / Fill / Fixed は仕様とコードレビューで守る。",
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
    "各要素が Hug・Fill・Fixed のどれかが説明できるか。",
    "最小幅、標準、広い画面、最大文字サイズのプレビューがあり、欠けや不自然な空白がないか。",
    "横に収まらないときの逃げ道が決まっているか。セーフエリアとキーボード表示中に主要操作が隠れていないか。",
  ],
  relatedThemeIds: ["03", "09", "17", "34"],
  sourceIds: ["wcag-reflow", "apple-hig-layout", "material-3-layout", "mdn-container-queries"],
} satisfies CompleteTheme;
