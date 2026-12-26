import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "40",
  slug: "40-design-diverge-converge",
  status: "complete",
  category: "research-strategy-ai",
  title: {
    ja: "デザインの発散と収束",
    en: "Design Divergence & Convergence",
  },
  summary:
    "案を広げる時間と絞る時間を分け、判断基準を先に決めてから構造の異なる複数案を比較する進め方を学びます。",
  tldr: {
    lead: "案を広げる時間と、案を絞る時間を分け、絞る基準は案を見る前に決める",
    body: "最初の案をそのまま仕上げると、ほかの解き方を知らないまま決まります。発散では構造が異なる案を複数出し、収束では評価軸で比べます。テーマ36が課題発見を扱うのに対し、ここでは課題が定まったあとの解決案の広げ方と絞り方を扱います。",
  },
  sharedPrinciples: [
    "解決案の段階では最低3つの構造案を粗い精度で並べる。",
    "評価軸と重みは利用者目的を上位に置き、案を見る前に決める。",
    "発散中は良し悪しで止めず、収束中に新案を足さない。",
    "選んだ案・捨てた案・理由を短く記録し、次の検証につなぐ。",
  ],
  termIds: [
    "diverge-converge",
    "double-diamond",
    "premature-convergence",
    "crazy-eights",
    "three-direction-exploration",
    "evaluation-criteria",
  ],
  demos: [
    {
      id: "diverge-converge",
      title: "具体例：発散 → 収束ワークショップデモ",
      caption:
        "Before では保存ボタンの色だけを変え、After ではリスト・カレンダー・買い物の3構造案と評価行列を比べられます。",
      file: "demos/DivergeConvergeDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "課題を聞いた直後に見覚えのある画面をひとつ仕上げると、レビューはボタンの色に偏り、もっと良い構造があったか確かめられません。",
    cognitiveOrStructural:
      "最初に見た案が基準になり（アンカリング）、仕上げた案ほど捨てにくくなります。発散と収束を同時に行うと無難な案しか残りません。",
    whyItSolves:
      "構造の異なる案を粗く並べれば固定が外れ、事前の評価軸で比べれば基準のすり替えを防げます。",
    practicalPrinciples:
      "案ごとに情報の置き場所・戻ってくるきっかけ・操作の単位を一文で書き、違いを言葉にします。",
  },
  engineering: {
    conclusion:
      "案の数や評価の記録漏れは検査できるが、案が本当に異なる構造か、評価が妥当かは機械には判断できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "検討した案の数",
        detect: "possible",
        autofix: "impossible",
        tools: ["テンプレート検査", "PR チェックリスト"],
        notes: "記録された案は数えられるが、案そのものは作れない。",
      },
      {
        target: "評価軸ごとの点数の記入漏れ",
        detect: "possible",
        autofix: "impossible",
        tools: ["表の空欄検知"],
        notes: "妥当性は別問題。",
      },
      {
        target: "選んだ理由の記載",
        detect: "partial",
        autofix: "impossible",
        tools: ["テキスト長・必須フィールド lint"],
        notes: "十分かは人が読む。",
      },
      {
        target: "案同士が構造的に異なるか",
        detect: "partial",
        autofix: "impossible",
        tools: ["構造説明文の類似度"],
        notes: "意味の違いは読めない。",
      },
      {
        target: "早期収束が起きていたか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["プロセスレビュー"],
        notes: "検討されなかった案は記録に残らない。",
      },
    ],
    rootCauses: [
      "発散で出なかった案は成果物から証明できない。",
      "構造の違いは見た目ではなく行動の違いとして現れる。",
      "評価の点数に正解はなく、立場で変わる。",
    ],
    realisticApproach:
      "テンプレートで案数・点数・理由の欠落を止め、構造の違いと重みの妥当性はファシリテーションとレビューで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["設計判断 JSON スキーマ", "CI テンプレート lint"],
      impossibleReason: "案の創出そのものは人のワークショップで行う。",
      guardrails: [
        "DesignDecisionRecord に directions.length >= 3 を要求する。",
        "各 direction に全 evaluation criterion の score を必須にする。",
      ],
      codeExample: {
        language: "typescript",
        title: "収束記録の検証",
        source: `function validate(record: DesignDecisionRecord) {
  if (record.directions.length < 3) throw new Error("need >= 3 directions");
  for (const d of record.directions) {
    for (const c of record.criteria) {
      if (d.scores[c.key] == null) throw new Error(\`missing \${c.key}\`);
    }
  }
  if (!record.rationale.trim()) throw new Error("missing rationale");
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["同左", "モバイル向けワークショップテンプレ"],
      impossibleReason: "モバイル固有の案の良し悪しは利用文脈による。",
      guardrails: [
        "3案はワイヤー程度でよいが、ナビ構造の違いを明示する。",
        "収束理由を issue / ADR に残す。",
      ],
      codeExample: {
        language: "typescript",
        title: "加重スコアの計算",
        source: `const total = (d: Direction) =>
  criteria.reduce((sum, c) => sum + (d.scores[c.key] ?? 0) * c.weight, 0);`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Xcode Preview の3案並置", "TestFlight での概念検証"],
      impossibleReason: "UIKit / SwiftUI のどちらで試すかは実装コストの判断。",
      guardrails: [
        "Tab・Navigation・Sheet の組み合わせが案ごとに異なることを確認する。",
        "TestFlight 前に構造比較メモを添付する。",
      ],
      codeExample: {
        language: "swift",
        title: "構造説明を型で残す",
        source: `struct DesignDirection: Identifiable {
  let id: String
  let structure: String // 情報の置き場所・主導線
  let scores: [String: Int]
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Figma / Compose ワイヤー", "内部デザインレビューテンプレ"],
      impossibleReason: "既存ナビグラフへの載せ方はプロダクト次第。",
      guardrails: [
        "案ごとに destination グラフが異なることを示す。",
        "選定理由を Confluence / ADR にリンクする。",
      ],
      codeExample: {
        language: "kotlin",
        title: "案IDと構造ラベル",
        source: `data class DesignDirection(
  val id: String,
  val structure: String,
  val scores: Map<String, Int>,
)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "ワイヤーはデスクで並べ、評価表はスプレッドシートや JSON で共有する。",
        "レビューでは色より情報の置き場所を先に議論する。",
      ],
      constraints: [
        "リモートワークでも Miro 等で3案を同時に見せる。",
        "ADR と Figma をリンクする。",
      ],
      interactions: ["案タブで構造プレビューを切り替える。", "評価行をホバーで強調する。"],
      detectionNotes: "PR テンプレートで directions 配列と rationale 必須を CI 検査する。",
      sourceIds: ["design-council-double-diamond", "nng-heuristics"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "モバイル案は縦長ワイヤーで3案並置し、親指圏とタブ構造の違いを示す。",
        "早期収束を防ぐため、最初の週は色・余白を固定する。",
      ],
      constraints: [
        "実機5台分のスクロール量の差を比較する。",
        "オフライン時の導線も評価軸に含める。",
      ],
      interactions: ["デモで案カードをタップしスコア表と連動させる。"],
      detectionNotes: "概念検証の issue に3案リンクがあるかチェックリストで確認する。",
      sourceIds: ["gv-sprint-crazy-8", "design-council-double-diamond"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "Tab bar・Navigation・Modal の組み合わせを案ごとに変える。",
        "Crazy 8s の成果を SwiftUI ラフで3案に絞る。",
      ],
      constraints: [
        "Human Interface Guidelines のパターンを踏まえつつ構造差を出す。",
        "Dynamic Type 前提でワイヤー。",
      ],
      interactions: ["プレビュー端末サイズを切り替えて3案を見比べる。"],
      detectionNotes: "プルリクに DesignDecisionRecord の validate ログを添付する。",
      sourceIds: ["apple-hig-layout", "design-council-double-diamond"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Bottom navigation・単一 Activity 多 Graph・買い物リスト連携など構造差を明示する。",
        "Material の型は使うが、早い段階ではテーマ色を固定する。",
      ],
      constraints: [
        "フォルダブル幅でも3案の主導線が説明できる。",
        "既存モジュール境界を評価軸に含める。",
      ],
      interactions: ["案選択でナビグラフのサムネイルを切り替える。"],
      detectionNotes: "デザインレビュー議事録に捨てた案と理由の行があるか確認する。",
      sourceIds: ["material-3-layout", "gv-sprint-crazy-8"],
    },
  },
  checklist: [
    "構造の異なる比較案が3つ以上あるか。ない場合、なぜこの構造か説明できるか。",
    "評価軸と重みが案を見る前に、利用者とプロダクト目的から決まっているか。",
    "選んだ理由と捨てた案の理由が記録され、レビューが表面の装飾に偏っていないか。",
  ],
  relatedThemeIds: ["36", "37", "39"],
  sourceIds: ["design-council-double-diamond", "gv-sprint-crazy-8", "nng-heuristics"],
} satisfies CompleteTheme;
