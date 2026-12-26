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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "aria-live 検査", "ユニットテスト"],
      impossibleReason: "提案文の事実確認と不確実性の伝わり方は人が判断する。",
      guardrails: [
        "生成中は `aria-live` で進捗を伝え、フォーカスは操作列に残す。",
        "承認前のフォーム送信やミューテーションをブロックする。",
      ],
      codeExample: {
        language: "typescript",
        title: "承認前は persist を呼ばない",
        source: `type Phase = "generating" | "proposed" | "approved";

async function onSave(phase: Phase, text: string) {
  if (phase !== "approved") throw new Error("Save requires explicit approval");
  return api.saveDraft(text);
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 320px", "タップ領域検査"],
      impossibleReason: "過信を招くコピーの妥当性は文脈判断。",
      guardrails: [
        "主要操作を画面下部に集め、生成中も中止を届く位置に置く。",
        "ワンタップ保存を避け、確認ステップを挟む。",
      ],
      codeExample: {
        language: "css",
        title: "操作列の折り返し",
        source: `.ai-actions { display: flex; flex-wrap: wrap; gap: var(--space-8); }
.ai-actions .primary { order: -1; width: 100%; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["View テスト", "Preview で状態網羅"],
      impossibleReason: "自然言語の正しさは画面外の事実確認が必要。",
      guardrails: [
        "SuggestionState で生成・提案・編集・失敗を分岐する。",
        "保存ボタンは approved に入ったときだけ表示する。",
      ],
      codeExample: {
        language: "swift",
        title: "状態で UI を分岐",
        source: `enum SuggestionState {
  case generating(String)
  case proposed(String)
  case approved(String)
  case failed(String)
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "状態ホイスティングのスナップショット"],
      impossibleReason: "参照元が内容を支えているかは人が読んで判断する。",
      guardrails: [
        "UiState で生成・提案・編集・失敗を表現する。",
        "副作用は承認イベントにだけ紐づける。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の UiState",
        source: `data class SuggestionUiState(
  val phase: Phase,
  val text: String,
  val sources: List<Source>,
  val canPersist: Boolean,
)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "提案ラベル、信頼の注記、参照リンクを同じカード内にまとめる。",
        "キーボードだけで生成から承認まで完結させる。",
      ],
      constraints: ["長い生成文は読み物幅で折り返す。", "承認前のショートカット保存を置かない。"],
      interactions: [
        "Tab で Before / After と操作ボタンを移動できる。",
        "編集後も承認なしでは保存されない。",
      ],
      detectionNotes: "Playwright で aria-live と承認前 API 未呼び出しを検査する。",
      sourceIds: ["microsoft-hax-ai", "nng-ai-disclosure", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "生成状態と中止を親指ゾーン付近に置く。",
        "不確実性の注記は本文の直後に置き、スクロールせず読めるようにする。",
      ],
      constraints: ["320px で操作が縦積みになっても欠けない。", "片手操作で編集まで届く。"],
      interactions: ["生成を中止しても前の画面文脈が失われない。", "参照リンクがタップ可能。"],
      detectionNotes: "狭い幅のスクリーンショットとタップ領域を確認する。",
      sourceIds: ["microsoft-hax-ai", "wcag-target-size-minimum", "nng-heuristics"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "Human Interface Guidelines に沿った確認ダイアログを影響度に応じて使う。",
        "生成中もキャンセルを常に表示する。",
      ],
      constraints: ["Dynamic Type で注記とボタンが欠けない。", "リンクは標準の Link で開く。"],
      interactions: [
        "VoiceOver で「提案」「推測を含む」と聞き分けられる。",
        "失敗後に再試行できる。",
      ],
      detectionNotes: "複数状態の Preview とスナップショットテストを使う。",
      sourceIds: ["apple-hig-alerts", "apple-hig-buttons", "microsoft-hax-ai"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material のプログレスとスナックバーで生成と結果を伝える。",
        "保存は確認付きの主ボタンに限定する。",
      ],
      constraints: [
        "フォントスケール拡大時も操作列が重ならない。",
        "外部リンクはカスタムタブで開く。",
      ],
      interactions: ["TalkBack で状態変化が通知される。", "編集フィールドにフォーカスが移る。"],
      detectionNotes: "Compose UI Test で canPersist が false のとき副作用がないことを確認する。",
      sourceIds: ["material-3-dialogs", "android-compose-a11y", "microsoft-hax-ai"],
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
