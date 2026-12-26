import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "23",
  slug: "23-design-critique",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "デザイン批評の型", en: "Design Critique" },
  summary:
    "Goal→Observation→Impact→Question の構造化批評と SBI モデルで、処方箋押し付けや個人攻撃を避けながらデザイン品質を上げるチーム習慣。",
  tldr: {
    lead: "直す案を言う前に、目的と観察と影響を揃える",
    body: "良い批評は「あなたのデザインはダメ」ではなく、共有ゴールに対する観察と影響、次の問いで進めます。プレゼンターは not-your-design の姿勢でメモし、ファシリテータが時間と発言バランスを守ります。",
  },
  sharedPrinciples: [
    "批評は作り手の人格ではなく、ユーザーゴールに対する仮説の検証として行う。",
    "観察はスクリーン上の事実で始め、解釈と影響を分けて語る。",
    "提案は Question で締め、プレゼンターが選択肢を保持する。",
    "コンテキスト（制約・期限・成功指標）を冒頭1分で固定してから見る。",
  ],
  termIds: [
    "design-critique",
    "prescriptive-feedback",
    "framing-context",
    "sbi-model",
    "not-your-design",
  ],
  demos: [
    {
      id: "design-critique",
      title: "具体例：批評スタイルの Before / After",
      caption:
        "処方箋押し付けと構造化 Critique を切り替え、フィルタ UI とペイウォール場面のフィードバックの差を確認できます。",
      file: "demos/CritiqueDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "批評会が好みの押し付けやデザイナーへの人格攻撃に変わると、心理的安全性が落ち、大胆な案が出なくなり、表面的なモック合わせだけが続きます。",
    cognitiveOrStructural:
      "人は自分の案が脅かされると防衛的になります。not-your-design と SBI（Situation-Behavior-Impact）は自己をモックから切り離し、観察可能な事実へ注意を向けます。",
    whyItSolves:
      "共通フレームがあると、初心者もベテランも同じ言語で高品質フィードバックを重ねられます。Question 終わりが処方箋を減らし、オーナーシップをプレゼンターに残します。",
    practicalPrinciples:
      "25〜45分のセッションで1案に集中し、ファシリテータが発言順とタイムボックスを守ります。メモはアクションではなく学びとして残します。",
  },
  engineering: {
    conclusion:
      "批評フォーマットのテンプレや PR コメント構造は促せるが、観察の質や影響の推論は自動化できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "デザインレビュー PR のコメントテンプレ使用",
        detect: "partial",
        autofix: "impossible",
        tools: ["GitHub saved replies", "Danger コメント"],
        notes: "フォーマット逸脱は検知しづらい。",
      },
      {
        target: "Figma コメントの @メンション乱用・人格語",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ファシリテーション", "チーム規約"],
        notes: "自然言語のトーンは未検査。",
      },
      {
        target: "批評前のゴール・制約ドキュメントリンク",
        detect: "possible",
        autofix: "partial",
        tools: ["PR テンプレ必須フィールド", "リンクチェック"],
        notes: "URL 存在は機械確認可能。",
      },
      {
        target: "処方箋のみで Observation が無いフィードバック",
        detect: "impossible",
        autofix: "impossible",
        tools: ["相互レビュー", "メンター同席"],
        notes: "内容理解が必要。",
      },
    ],
    rootCauses: [
      "コンテキスト共有がなく、批評者が別プロダクトの正解を持ち込む。",
      "「こう直して」が早口で飛び、観察と影響が省略される。",
      "ファシリテータ不在で声の大きい人が設計を事実上決定する。",
    ],
    realisticApproach:
      "批評テンプレを Figma と PR に置き、ファシリテータをローテし、新人には SBI の例文ライブラリを配る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Figma", "GitHub PR", "Storybook レビュー"],
      impossibleReason: "フィルター UI が業務文脈で理解可能かは批評でしか測れない。",
      guardrails: [
        "批評依頼に user goal と制約を markdown で添付。",
        "キーボード操作デモをライブで必ず一度見せる。",
      ],
      codeExample: {
        language: "typescript",
        title: "PR 批評テンプレを型で骨子固定",
        source: `type CritiqueNote = {
  goal: string;
  observation: string;
  impact: string;
  question: string;
};`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["デバイスフレームプレビュー", "390px Storybook"],
      impossibleReason: "親指届きの判断は実機批評が必要。",
      guardrails: [
        "モバイル批評は縦向きスクショを標準にする。",
        "誤タップリスクは観察として数値とセットで書く。",
      ],
      codeExample: {
        language: "html",
        title: "批評用に状態を data 属性で固定",
        source: `<motion-div data-critique-state="paywall-open" aria-hidden="false">`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Xcode Previews", "TestFlight スクショ"],
      impossibleReason: "HIG 整合とブランド差はトレードオフの批評が必要。",
      guardrails: [
        "Large Title / シートの選択理由を framing で先に読む。",
        "VoiceOver 読み上げ順を Observation に含める。",
      ],
      codeExample: {
        language: "swift",
        title: "プレビュー名を批評状態と一致",
        source: `#Preview("Critique – filter expanded") { FilterScreen(previewState: .expanded) }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose Preview", "Figma デバイス枠"],
      impossibleReason: "Material コンポーネント逸脱の影響は文脈次第。",
      guardrails: [
        "Bottom sheet と full screen の批評は task 文脈を添付。",
        "TalkBack 焦点順を Impact に必ず書く。",
      ],
      codeExample: {
        language: "kotlin",
        title: "PreviewParameter で批評シーンを列挙",
        source: `@PreviewParameter(CritiqueStates::class) state: FilterUiState`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "hover 前提の説明は Observation ではなく仮定としてマークする。",
        "フォーカスリング欠落は Impact を a11y に書く。",
      ],
      constraints: [
        "デスクトップ幅だけで mobile 案を批評しない。",
        "データ密度が高い画面は時間を延ばす。",
      ],
      interactions: [
        "フィルタ変更の即時反映を観察として録メモ。",
        "エラー文の専門用語を Impact に。",
      ],
      detectionNotes: "Storybook の a11y  addon 結果を批評前に全員が見る。",
      sourceIds: ["nng-heuristics", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "片手操作を framing に入れた上で CTA 位置を批評する。",
        "タップターゲットは SBI の Behavior に px で書く。",
      ],
      constraints: [
        "スクロール後の sticky 要素を Observation に含める。",
        "ソフトキーボード出現後のレイアウトを必ず見る。",
      ],
      interactions: [
        "ペイウォールは goal（収益 vs 信頼）を冒頭に固定。",
        "シート dismiss の発見性を Question で。",
      ],
      detectionNotes: "390px キャプチャと axe の結果を批評チケットに添付する。",
      sourceIds: ["nng-usability-testing", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "システムコンポーネント準拠は constraining として共有。",
        "destructive 操作は Impact を誤操作コストで。",
      ],
      constraints: [
        "Dynamic Type 最大で批評用プレビューを用意。",
        "ダークモード差分を Observation に。",
      ],
      interactions: [
        "戻るスワイプとカスタム dismiss の二重定義を避ける批評。",
        "アラート乱用は prescriptive ではなく Question。",
      ],
      detectionNotes: "Accessibility Audit の指摘を Observation リストにコピーする。",
      sourceIds: ["apple-hig", "nng-heuristics"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material 色役割の逸脱はブランド理由を framing 要求。",
        "FAB とバナーの競合を Observation。",
      ],
      constraints: [
        "RTL レイアウトを批評スコープに含めるか事前合意。",
        "トークン未使用色は Repetition 観点で指摘。",
      ],
      interactions: [
        "Snackbar で足りる操作にフル画面遷移を使っていないか。",
        "権限 rationale を Impact に。",
      ],
      detectionNotes: "Compose lint の警告を批評前チェックリストにする。",
      sourceIds: ["material-3", "nng-heuristics"],
    },
  },
  checklist: [
    "セッション冒頭でゴール・制約・成功指標が読み上げられたか。",
    "フィードバックが Observation→Impact→Question の順を守っているか。",
    "プレゼンターが修正案の筆を持ち、批評は問いかけで終わっているか。",
  ],
  relatedThemeIds: ["22", "24", "19"],
  sourceIds: ["nng-heuristics", "nng-usability-testing", "apple-hig"],
} satisfies CompleteTheme;
