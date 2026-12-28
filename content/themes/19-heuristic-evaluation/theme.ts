import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "19",
  slug: "19-heuristic-evaluation",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "ヒューリスティック評価", en: "Nielsen's 10 Heuristics" },
  summary:
    "ニールセンの10原則を物差しに専門家レビューで致命的な使い勝手欠陥を低コストで洗い出し、深刻度で修正優先度を決める手法。",
  tldr: {
    lead: "「なんとなく使いにくい」を10の診断コードに分解する",
    body: "ヒューリスティック評価は経験則に照らして UI を点検するインスペクションです。ユーザーテストより速く明らかな欠陥を潰せるため、設計レビューの一次フィルターとして有効です。",
  },
  sharedPrinciples: [
    "3〜5人が独立評価し、結果を統合してから優先度を決める。",
    "感想ではなく「#○ 原則違反（深刻度n）」と名指しする。",
    "10原則同士のトレードオフを意識し、一つを突き詰めすぎない。",
    "洗い出し後はユーザビリティテストでドメイン特有の誤解を検証する。",
  ],
  termIds: [
    "heuristic-evaluation",
    "nielsen-heuristics",
    "severity-rating",
    "cognitive-walkthrough",
    "recognition-recall",
  ],
  demos: [
    {
      id: "heuristic-checkout",
      title: "具体例：配送先変更フローの Before / After",
      caption:
        "Before / After と4原則トグルで、進捗表示・再認・破壊操作分離・ラベル一貫性の差を確認できます。",
      file: "demos/HeuristicCheckoutDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "観点がないまま画面を見ると色やモダンさの感想に終始し、エラー回復不能や誤操作の罠など本質的欠陥がリリース後まで残ります。",
    cognitiveOrStructural:
      "10原則は短期記憶の限界・フィードバック待ちの不安・スリップ（うっかり誤操作）といった認知制約から逆算された設計指針です。",
    whyItSolves:
      "共通言語と深刻度で議論が客観化され、エンジニア・PM・デザイナー間で即座に修正合意が取りやすくなります。",
    practicalPrinciples:
      "複数人で独立評価し深刻度で並べ替えます。原則番号で記録し、ユーザーテストと併用して見落としを減らします。",
  },
  engineering: {
    conclusion:
      "構造的欠落（ローディング未表示・空エラー文・破壊ボタン直置き）は一部検知できるが、文脈や語彙の妥当性は自動化できません。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "非同期処理の loading / error / success 状態型",
        detect: "partial",
        autofix: "partial",
        tools: ["TypeScript", "UI テスト", "Storybook interaction tests"],
        notes: "状態の欠落は型で強制できる。",
      },
      {
        target: "ラベル・トークン・コンポーネント名の一貫性",
        detect: "possible",
        autofix: "partial",
        tools: ["Design Token Lint", "用語辞書チェック"],
        notes: "表記揺れは静的に拾える。",
      },
      {
        target: "破壊的操作の確認ステップ",
        detect: "partial",
        autofix: "impossible",
        tools: ["ESLint ルール", "コンポーネント API 検査"],
        notes: "構造は検査できるが重さは文脈次第。",
      },
      {
        target: "現実世界の言葉との一致・回復可能性の文言品質",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ヒューリスティック評価", "ユーザビリティテスト"],
        notes: "存在チェックでは意味は保証できない。",
      },
    ],
    rootCauses: [
      "エラーコードが技術的には正確でもユーザーに意味が伝わらない。",
      "同じ「削除」でも Undo で足りるケースと再入力が必要なケースで防止の重さが異なる。",
      "原則同士がトレードオフを起こす（最小限デザイン vs 状態視認性など）。",
    ],
    realisticApproach:
      "非同期状態と破壊操作の API を型で強制し、文言と導線の妥当性は複数人のヒューリスティック評価とテストで担保する。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
    },
    ios: {
      status: "applies",
      role: "applies",
    },
    android: {
      status: "applies",
      role: "applies",
    },
  },
  checklist: [
    "保存・送信・削除など非同期操作に進行中・成功・失敗＋回復導線があるか。",
    "ユーザーに別画面の数値や ID を覚えて入力させていないか。",
    "取り消せない操作が主ボタンの隣に同じ見た目で並んでいないか。",
  ],
  relatedThemeIds: ["20", "22", "23", "24"],
  sourceIds: ["nng-heuristics", "nng-usability-testing", "wcag-name-role-value"],
} satisfies CompleteTheme;
