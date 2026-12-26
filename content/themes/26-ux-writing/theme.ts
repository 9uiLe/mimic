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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["textlint", "axe-core", "Playwright"],
      impossibleReason: "ダイアログで何が最優先かは画面目的とドメイン知識次第。",
      guardrails: [
        "confirm() と alert() を避け、role=alertdialog と意味のあるラベルを使う。",
        "i18n キーに生の例外文字列を渡さない。",
      ],
      codeExample: {
        language: "typescript",
        title: "Web でユーザー向けエラーを型で分離する",
        source: `type UserFacingError = {
  title: string;
  reason: string;
  recoveryLabel: string;
  fallbackLabel?: string;
};

function toDisplayable(cause: unknown): UserFacingError {
  if (cause instanceof PayloadTooLarge) {
    return {
      title: "画像をアップロードできませんでした",
      reason: "ファイルサイズが 10MB を超えています",
      recoveryLabel: "圧縮して再送信",
      fallbackLabel: "別の画像を選ぶ",
    };
  }
  throw cause;
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["textlint", "Playwright 390px", "Lighthouse"],
      impossibleReason: "狭いボタン幅で動詞ラベルをどこまで省略するかは文脈判断。",
      guardrails: [
        "主要アクションは動詞を省略しない。折り返しで高さが増えても min-height 44px を守る。",
        "エラーは画面上部の alert とインラインの両方で同じ文言を繰り返さない。",
      ],
      codeExample: {
        language: "html",
        title: "破壊的確認のボタン文言",
        source: `<dialog aria-labelledby="confirm-title">
  <h2 id="confirm-title">下書きを削除しますか？</h2>
  <p>入力中のメモは完全に削除され、元に戻せません。</p>
  <button type="button">編集を続ける</button>
  <button type="button">下書きを削除</button>
</dialog>`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Localizable.xcstrings 検証", "SwiftLint", "XCUITest"],
      impossibleReason: "Voice の温度感はプロダクト文脈で決まる。",
      guardrails: [
        "confirmationDialog で destructive には動詞タイトルを渡す。",
        "LocalizedError は title と recoverySuggestion を分ける。",
      ],
      codeExample: {
        language: "swift",
        title: "破壊的確認とユーザー向けエラー",
        source: `struct DestructiveConfirmation {
  let title: String
  let message: String
  let destructiveVerb: String
  let safeVerb: String
}

struct UserFacingError: LocalizedError {
  let title: String
  let reason: String
  let recoveryAction: String
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Android Lint", "Compose UI Test", "string resource audit"],
      impossibleReason: "Material の短文ガイドとブランドトーンの両立は人が調整する。",
      guardrails: [
        "strings.xml に例外メッセージを直書きしない。sealed class で UI 文言を限定する。",
        "AlertDialog の肯定ボタンに「OK」だけを置かない。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose で表示可能なエラーを sealed class にする",
        source: `sealed class UserFacingError(val title: String, val reason: String) {
  data class UploadTooLarge(val mb: Double) :
    UserFacingError("画像をアップロードできませんでした", "現在 ${"$"}mb MB です")
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "キーボード操作でも確認ダイアログのデフォルトフォーカスが安全側にある。",
        "長い説明は本文に、結果はボタンラベルに閉じ込める。",
      ],
      constraints: [
        "hover でしか見えない補足文言に重要な結果を書かない。",
        "複数モニタで文字数が増えてもレイアウトが壊れないよう max-width を設ける。",
      ],
      interactions: [
        "Esc で閉じたあとフォーカスが元のトリガーに戻る。",
        "スクリーンリーダーはタイトル→本文→ボタンの順で読む。",
      ],
      detectionNotes: "textlint と axe の accessible name、Playwright でダイアログ文言を検査する。",
      sourceIds: ["nng-microcopy", "nng-error-message-guidelines", "google-ux-writing-intro"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "片手でも誤タップしにくい動詞ラベルを優先する。",
        "エラーは原因と回復ボタンを同じカードにまとめる。",
      ],
      constraints: [
        "ボタン2列でラベルが2行になるときは縦積みを許容する。",
        "システムフォント拡大でもラベルが切り捨てられない。",
      ],
      interactions: [
        "ボトムシートのスワイプ閉じと「キャンセル」ラベルの意味が重複しない。",
        "トーストだけで破壊的結果を伝えない。",
      ],
      detectionNotes: "390px Playwright と textlint で OK 単独使用を監視する。",
      sourceIds: ["nng-microcopy", "material-3-dialogs", "wcag-resize-text"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "HIG のアラートと confirmationDialog のボタン順・スタイルに合わせる。",
        "Dynamic Type でも動詞ラベルが省略されないよう優先度を上げる。",
      ],
      constraints: [
        "SF Symbols だけで破壊的操作を示さない。VoiceOver に結果を読ませる。",
        "短い日本語ラベルでも英語より長くなりうることを Localizable で検証する。",
      ],
      interactions: [
        "destructive ボタンは下部に置き、safe な選択肢を先に読み上げる。",
        "エラーアラートに回復アクションを Alert ボタンとして載せる。",
      ],
      detectionNotes: "xcstrings の禁止語リストと実機 VoiceOver でラベルだけの理解度を試す。",
      sourceIds: ["apple-hig-alerts", "nng-error-message-guidelines", "google-ux-writing-intro"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material Dialog のタイトル・本文・ボタンの役割分担を守る。",
        "TalkBack ではボタンラベルが操作結果として完結する。",
      ],
      constraints: [
        "文字列リソースのプレースホルダー順序をロケールごとに維持する。",
        "Snackbar だけでデータ消失を伝えない。",
      ],
      interactions: [
        "確認ダイアログの dismiss は安全な動詞にする。",
        "インラインエラーとダイアログで文言が矛盾しない。",
      ],
      detectionNotes: "Lint と Compose UI Test、辞書リントで用語揺れを検知する。",
      sourceIds: ["material-3-dialogs", "nng-microcopy", "android-a11y-apps"],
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
