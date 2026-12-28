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
    "構造の異なる比較案が3つ以上あるか。ない場合、なぜこの構造か説明できるか。",
    "評価軸と重みが案を見る前に、利用者とプロダクト目的から決まっているか。",
    "選んだ理由と捨てた案の理由が記録され、レビューが表面の装飾に偏っていないか。",
  ],
  relatedThemeIds: ["36", "37", "39"],
  sourceIds: ["design-council-double-diamond", "gv-sprint-crazy-8", "nng-heuristics"],
} satisfies CompleteTheme;
