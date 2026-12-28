import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "35",
  slug: "35-ai-ux",
  status: "complete",
  category: "research-strategy-ai",
  title: {
    ja: "AIネイティブUIと不確実性の設計",
    en: "AI UX",
  },
  summary:
    "AI の出力が確率的で誤りうることを前提に、状態、根拠、不確実性、修正、人の承認を画面に組み込む方法を学びます。",
  tldr: {
    lead: "AI の出力は答えではなく提案として見せ、確かめる・直す・採用する判断を利用者に残す",
    body: "従来のUIは同じ操作に同じ結果が返ることを前提にしています。生成AIは同じ入力でも違う出力を返し、もっともらしい誤りを含むことがあります。生成の状態、根拠、不確かさ、編集と作り直し、保存前の承認を設計に含めます。",
  },
  sharedPrinciples: [
    "出力は「提案」として示し、断定的な表現と根拠のない数字を避ける。",
    "生成中・失敗・中止の状態を見せ、編集・作り直し・取り消しを用意する。",
    "影響の大きい操作ほど、参照元の提示と明示的な承認を強くする。",
    "AI の能力と限界を使い始める前に伝え、期待を実際の精度に合わせる。",
  ],
  termIds: [
    "probabilistic-interface",
    "hallucination",
    "source-attribution",
    "ai-trust-calibration",
    "human-in-the-loop",
    "ai-streaming-state",
    "correctability",
  ],
  demos: [
    {
      id: "ai-suggestion",
      title: "具体例：Before / After デモ",
      caption:
        "冷蔵庫の材料から夕食を提案する AI アシスタントです。After では生成・編集・作り直し・承認の流れを試せます。",
      file: "demos/AiSuggestionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "生成AIは自然な文章で答えるため、誤った内容でも正しく見えます。断定的な表現や根拠のない数字は過信を生み、気づかないまま保存や送信すると後から修正する負担が大きくなります。",
    cognitiveOrStructural:
      "流暢な表現と断定は、正しさの手がかりとして受け取られやすい。待ち時間に何が起きているか分からないと、不安になったり途中で離れたりします。",
    whyItSolves:
      "提案であること、推測の明示、参照元があれば利用者は自分で確かめられます。編集・作り直し・承認があれば誤りがあっても被害を小さくできます。生成状態と中止は待ち時間を納得できるものにします。",
    practicalPrinciples:
      "気軽にやり直せる出力は軽く扱い、健康・お金・送信・削除に関わる出力は根拠と明示的承認を必須にします。",
  },
  engineering: {
    conclusion:
      "表示要素の有無は検査できるが、出力が正しいか、不確実性の示し方が適切かは自動化しきれない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "生成中の状態表示と中止手段があるか",
        detect: "possible",
        autofix: "partial",
        tools: ["状態型のユニットテスト", "コンポーネントテスト"],
        notes: "状態の型を用意すれば表示漏れを防げる。",
      },
      {
        target: "承認前に保存・送信していないか",
        detect: "possible",
        autofix: "partial",
        tools: ["E2E", "副作用のモック"],
        notes: "承認済みの状態だけが保存処理を呼べる型にする。",
      },
      {
        target: "出典リンクが存在し、到達できるか",
        detect: "partial",
        autofix: "impossible",
        tools: ["リンクチェッカー"],
        notes: "リンク切れは分かるが、出典が内容を支えているかは別問題。",
      },
      {
        target: "出力内容が事実として正しいか",
        detect: "partial",
        autofix: "impossible",
        tools: ["別モデルによる検査"],
        notes: "検査自体も誤りうる。",
      },
      {
        target: "不確実性の表現が利用者に適切に伝わるか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザビリティテスト"],
        notes: "受け取り方は利用者と文脈で変わる。",
      },
    ],
    rootCauses: [
      "生成結果は毎回同じとは限らず、決まった正解との比較だけでは品質を判定しきれない。",
      "正しさは最新の事実や利用者個人の状況に依存し、画面やコードの中だけでは確かめられない。",
      "不確実性を数値で示しても、その数値自体の信頼性は推定であり、表示の妥当性を機械的に保証できない。",
      "自動で表現を弱めても、慎重さを伝えられているか不安をあおりすぎていないかは人が読んで判断する必要がある。",
    ],
    realisticApproach:
      "状態型と承認ゲートで保存漏れと誤保存を止め、出典リンクの存在は自動検査する。内容の正しさと表現の適切さはレビューと観察で守る。",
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
    "AI の出力が「提案」として示され、根拠や参照元を利用者が確かめられるか。",
    "生成中、失敗、中止の状態があり、出力を編集・作り直し・取り消せるか。",
    "保存、送信、購入、削除など影響の大きい操作は、人が内容を確認して承認してから実行されるか。",
  ],
  relatedThemeIds: ["17", "33", "34", "36"],
  sourceIds: ["microsoft-hax-ai", "nng-ai-disclosure", "nng-heuristics", "apple-hig-alerts"],
} satisfies CompleteTheme;
