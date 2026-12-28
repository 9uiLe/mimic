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
    "セッション冒頭でゴール・制約・成功指標が読み上げられたか。",
    "フィードバックが Observation→Impact→Question の順を守っているか。",
    "プレゼンターが修正案の筆を持ち、批評は問いかけで終わっているか。",
  ],
  relatedThemeIds: ["22", "24", "19"],
  sourceIds: ["nng-heuristics", "nng-usability-testing", "apple-hig"],
} satisfies CompleteTheme;
