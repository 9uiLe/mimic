import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "26",
  slug: "26-ux-writing",
  status: "complete",
  category: "ia-flow",
  title: { ja: "UXライティングとマイクロコピー", en: "UX Writing" },
  summary:
    "ボタン・見出し・エラー文のわずかな言葉選びが、誤操作の防止と離脱率改善にどう直結するかを体系的に学ぶ。",
  tldr: {
    lead: "UIの半分は言葉でできている",
    body: "ユーザーは説明文を熟読せず、ボタンのラベルだけを拾い読みして押す。「OK / キャンセル」のような汎用ラベルを具体的動詞に変え、エラー文に「何が起きたか・原因・次の手」を揃えるだけで、UI改修なしに誤操作と問い合わせが劇的に減る。",
  },
  sharedPrinciples: [
    "ダイアログ本文を隠しても、ボタンだけで押した結果が予測できる動詞ラベルにする。",
    "エラーは What / Why / Next Step の3点を揃え、生の例外文字列を UI に出さない。",
    "同一概念の用語揺れ（保存 / ブックマークなど）をグロッサリーで統一する。",
    "ユーザーを責めず、結論・数値・動詞を文頭に置く。",
  ],
  termIds: [
    "uxwriting-microcopy",
    "uxwriting-error-framework",
    "uxwriting-action-cta",
    "uxwriting-voice-tone",
    "uxwriting-content-design",
    "uxwriting-double-negative",
  ],
  demos: [
    {
      id: "microcopy",
      title: "具体例：確認ダイアログとエラー回復のマイクロコピー",
      caption:
        "シナリオと Before / After を切り替え、本文を読まずにボタンだけ見たとき結果が予測できるか試せます。",
      file: "demos/MicrocopyDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "「不正なリクエスト」「OK / キャンセル」「処理に失敗しました」など、実装側の都合で書かれた文言はユーザーに翻訳コストと不安を押し付ける。",
    cognitiveOrStructural:
      "ユーザーはモーダル本文を読まずに視線をすぐボタンへ落とす（スキャン読み）。ボタン単体で結果が分からないと、本文へ視線を往復させて認知負荷が跳ね上がり、誤タップも増える。",
    whyItSolves:
      "「下書きを削除」「編集を続ける」のように押した直後の未来を言語化すると、本文を読まなくても安心して判断できる。エラーでも次の1手があれば行き止まりにならない（フィードフォワード）。",
    practicalPrinciples:
      "「あなたの入力が間違っています」ではなく行動を主語にする。重要な情報を文頭に置き、スマホの狭い画面でも一目で読める長さに削る。",
  },
  engineering: {
    conclusion:
      "禁止ワード・用語揺れ・生エラーコード露出は機械検知できるが、状況に最適な言い回しは自動生成しきれない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "用語揺れ（お気に入り vs 保存）",
        detect: "possible",
        autofix: "partial",
        tools: ["textlint", "辞書ベースリント"],
        notes: "表記統一は辞書で強制できる。",
      },
      {
        target: "生エラー文字列（error.localizedDescription）の直出し",
        detect: "possible",
        autofix: "impossible",
        tools: ["DisplayableError 型", "ESLint / SwiftLint"],
        notes: "型で UI 表示を制限できる。",
      },
      {
        target: "汎用ボタン（OK / キャンセル）の乱用",
        detect: "partial",
        autofix: "impossible",
        tools: ["textlint", "正規表現警告"],
        notes: "適切な動詞は操作内容に依存する。",
      },
      {
        target: "感情に寄り添ったトーン・責めない表現",
        detect: "impossible",
        autofix: "impossible",
        tools: ["人間によるコンテンツレビュー"],
        notes: "状況の重みはコードから判断不可。",
      },
    ],
    rootCauses: [
      "原因と回復手段の非対称性：同じ HTTP 400 でも画像サイズ超過とセッション切れでは次の行動が異なる。",
      "トーンの文脈依存：カジュアルな SNS と金融では同じ完了メッセージでも適切な敬語レベルが異なる。",
      "レイアウト制約：日本語と英語で文字数が変わり、ボタン幅を壊さず意味を保つ圧縮には人の編集が要る。",
    ],
    realisticApproach:
      "textlint と型付き UserFacingError、破壊的確認 API で下限を CI に載せ、トーンと最適な動詞はライティングガイドとレビューで守る。",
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
    "ダイアログの本文を隠してボタンのラベルだけ見たとき、押した結果が100%予測できる動詞になっているか。",
    "エラーに内部コードや英語例外が露出せず、「何が起きたか・理由・次のボタン」が揃っているか。",
    "同一プロダクト内で同じ概念を別名で呼んでいる箇所がないか。",
  ],
  relatedThemeIds: ["08", "13", "14", "19"],
  sourceIds: [
    "nng-microcopy",
    "nng-error-message-guidelines",
    "google-ux-writing-intro",
    "apple-hig-alerts",
  ],
} satisfies CompleteTheme;
