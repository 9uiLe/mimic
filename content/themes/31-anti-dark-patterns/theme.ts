import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "31",
  slug: "31-anti-dark-patterns",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "行動経済学とダークパターン", en: "Anti-Dark Patterns" },
  summary:
    "人の判断のクセを理解したうえで、利用者をだます設計と、利用者の利益に沿って選択を助ける設計の境界を見分ける。",
  tldr: {
    lead: "同じ「既定値」でも、誰の利益に向いているかで倫理的ナッジとダークパターンに分かれる",
    body: "選択肢の見せ方・初期値・言葉づかいに人は強く影響される。利用者が後から「だまされた」と感じる設計は解約・低評価・信頼喪失として返ってくる。判断基準は、利用者本人に説明したとき納得できるかどうか。",
  },
  sharedPrinciples: [
    "同意・購読の初期値は未選択か、利用者の利益に向いた既定値にする。",
    "承諾と拒否の選択肢を同じ視覚的重みで並べ、拒否は中立な言葉にする。",
    "緊急性・希少性・割引にはデータに基づく根拠を示す。",
    "解約・退会の手順をわざと複雑にしない（スラッジを避ける）。",
  ],
  termIds: [
    "dark-patterns",
    "nudge",
    "default-effect",
    "confirmshaming",
    "loss-aversion-scarcity",
    "sludge",
  ],
  demos: [
    {
      id: "consent-trial",
      title: "具体例：無料トライアルの Before / After",
      caption:
        "ダークパターンの同意画面（Before）と、倫理的ナッジ（After）を切り替え、ボタン操作の差を比べられます。",
      file: "demos/ConsentDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "事前チェックや恥じさせる文言は登録率を一時的に上げるが、後から気づいた利用者は解約し、レビューで不満を書き、信頼を失う。",
    cognitiveOrStructural:
      "既定値効果でチェック済み項目はそのまま受け入れられやすく、拒否が小さなリンクだと選択肢として認識されにくい。損失をにおわせる言葉は内容を読まずに承諾させる。",
    whyItSolves:
      "同じ見た目の選択肢、未選択の初期状態、中立な拒否、条件の事前明示により、本人の意思が結果に反映され、長期の継続につながる。",
    practicalPrinciples:
      "既定値は「利用者に説明できるか」で決める。感謝されるか不信を持たれるかをチームで言語化する。",
  },
  engineering: {
    conclusion: "既知の型にはまる手口は検知できるが、欺瞞かどうかの最終判断は自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "同意チェックボックスの初期値が true",
        detect: "possible",
        autofix: "possible",
        tools: ["型システム", "Lint", "単体テスト"],
        notes: "初期値を固定できる。",
      },
      {
        target: "承諾と拒否のボタンサイズ・コントラストの大きな差",
        detect: "partial",
        autofix: "partial",
        tools: ["描画計測", "Playwright bounding box"],
        notes: "意図的かは判断できない。",
      },
      {
        target: "既知のコンファームシェイミング文言",
        detect: "partial",
        autofix: "impossible",
        tools: ["文字列 Lint", "i18n カタログ"],
        notes: "辞書外の言い回しはすり抜ける。",
      },
      {
        target: "画面全体が利用者を誤解させるか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザビリティテスト", "法務レビュー"],
        notes: "文脈と理解に依存する。",
      },
    ],
    rootCauses: [
      "欺瞞は文言・配置・タイミングの組み合わせで生まれ、部品単位では捉えられない。",
      "対象ユーザーによって誤解の起きやすさが変わる。",
      "事業上の意図はコードに書かれない。",
    ],
    realisticApproach:
      "既定値 false と拒否コピー Lint で下限を守り、画面全体の倫理はデザインレビューと利用者説明テストで確認する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe-core", "ESLint", "Playwright 計測"],
      impossibleReason: "マウス hover で隠していた選択肢の意図までは読めない。",
      guardrails: [
        "checkbox defaultChecked をマーケ同意に使わない。",
        "拒否リンクを 12px のみのテキストにしない。",
      ],
      codeExample: {
        language: "html",
        title: "対等な選択肢",
        source: `<div role="group" aria-labelledby="email-opt">
  <p id="email-opt">情報メールを受け取りますか？</p>
  <button type="button" class="cta-secondary">受け取る</button>
  <button type="button" class="cta-secondary">受け取らない</button>
</div>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "文字列 Lint"],
      impossibleReason: "狭い画面で縦積みにしたときの印象は文脈次第。",
      guardrails: [
        "拒否を画面外フッターのみに置かない。",
        "タップ領域 44px を承諾・拒否で揃える。",
      ],
      codeExample: {
        language: "css",
        title: "同等サイズの選択ボタン",
        source: `.choice-row button {
  flex: 1 1 8rem;
  min-height: 44px;
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "スナップショット", "文字列カタログ"],
      impossibleReason: "SwiftUI の buttonStyle 差が意図的ナッジかは文脈判断。",
      guardrails: [
        "同意状態を enum で未選択から始める。",
        "borderedProminent を拒否側だけに使わない。",
      ],
      codeExample: {
        language: "swift",
        title: "ConsentChoice と対等ボタン",
        source: `enum ConsentChoice: Equatable { case accept, decline }

@State private var choice: ConsentChoice? = nil

Button("受け取る") { choice = .accept }
  .frame(maxWidth: .infinity, minHeight: 44)
Button("受け取らない") { choice = .decline }
  .frame(maxWidth: .infinity, minHeight: 44)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Lint", "Compose UI Test", "リソース検査"],
      impossibleReason: "Material の強調色の使い分けがダークパターンかは判断が必要。",
      guardrails: [
        "CheckedState を利用者利益に寄せた初期値だけに使う。",
        "TextButton だけを拒否に使い Filled を承諾だけにしない。",
      ],
      codeExample: {
        language: "kotlin",
        title: "未選択から始める購読選択",
        source: `var choice by remember { mutableStateOf<Boolean?>(null) }

OutlinedButton(onClick = { choice = true }, modifier = Modifier.fillMaxWidth()) {
  Text("受け取る")
}
OutlinedButton(onClick = { choice = false }, modifier = Modifier.fillMaxWidth()) {
  Text("受け取らない")
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "Web フォームの既定値は利用者が後から説明できるものに限定する。",
        "hover でだけ現れるオプトアウトを作らない。",
      ],
      constraints: [
        "Cookie バナーの「拒否すべて」は「同意」より遅く見つからないようにする（EU 指針）。",
        "小さなモーダルでスクロール外に拒否を置かない。",
      ],
      interactions: [
        "Tab 順で承諾・拒否の両方に到達できる。",
        "confirm ダイアログのボタンラベルは中立にする。",
      ],
      detectionNotes: "DOM 計測と文字列 Lint で事前チェックと拒否サイズを検査する。",
      sourceIds: ["ftc-dark-patterns", "nng-dark-patterns"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "片手操作でも拒否が親指ゾーンに入るよう配置する。",
        "タイマー付き全画面広告の閉じるボタンを極小にしない。",
      ],
      constraints: [
        "ソフトキーボード表示時に拒否ボタンが隠れない。",
        "ダブルタップ誤操作を誘う重なった CTA を避ける。",
      ],
      interactions: [
        "ボトムシートで同等高さの選択肢を並べる。",
        "スワイプで誤同意しないよう確認を挟む。",
      ],
      detectionNotes: "390px Playwright でボタン寸法とコントラストを測る。",
      sourceIds: ["deceptive-design", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "App Store レビューガイドラインの欺瞞的な課金・同意 UI を避ける。",
        "alert の破壊的ボタンを承諾側にだけ強調しない。",
      ],
      constraints: [
        "StoreKit シートはシステム UI のため、前後のカスタム画面で誤解を生まない。",
        "トライアル条件はカスタム画面で明示してからシートへ進む。",
      ],
      interactions: [
        "同じ buttonStyle で受け入れと拒否を並べる。",
        "Confirmshaming 文言を拒否ラベルに使わない。",
      ],
      detectionNotes: "スナップショットと文字列 Lint を組み合わせる。",
      sourceIds: ["apple-hig-alerts", "ftc-dark-patterns"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Play ポリシーの欺瞞的な行動誘導を避ける。",
        "Material ダイアログで肯定・否定ボタンのコントラストを偏らせない。",
      ],
      constraints: [
        "バックボタンで同意を迂回できない無限モーダルを積み重ねない。",
        "通知チャンネル既定を販促オンにしない。",
      ],
      interactions: [
        "Filled / Outlined を承諾だけに使わず、対等に使う。",
        "スヌークバーで取り消しを同等に提示する。",
      ],
      detectionNotes: "Compose UI Test でボタン bounds と初期チェック状態を検証する。",
      sourceIds: ["google-play-billing", "deceptive-design"],
    },
  },
  checklist: [
    "同意・購読・通知許可の初期値が、利用者ではなく事業者の利益に寄っていないか。",
    "「やめる」「受け取らない」「閉じる」が進む選択肢と同じくらい見つけやすく、中立な言葉か。",
    "緊急性・希少性・割引の表示に実データに基づく根拠があるか。",
  ],
  relatedThemeIds: ["30", "32", "12", "33"],
  sourceIds: ["ftc-dark-patterns", "deceptive-design", "nng-dark-patterns"],
} satisfies CompleteTheme;
