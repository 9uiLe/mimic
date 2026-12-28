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
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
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
    "同意・購読・通知許可の初期値が、利用者ではなく事業者の利益に寄っていないか。",
    "「やめる」「受け取らない」「閉じる」が進む選択肢と同じくらい見つけやすく、中立な言葉か。",
    "緊急性・希少性・割引の表示に実データに基づく根拠があるか。",
  ],
  relatedThemeIds: ["30", "32", "12", "33"],
  sourceIds: ["ftc-dark-patterns", "deceptive-design", "nng-dark-patterns"],
} satisfies CompleteTheme;
