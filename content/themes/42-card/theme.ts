import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "42",
  slug: "42-card",
  status: "complete",
  category: "components-craft",
  title: { ja: "Card", en: "Card" },
  summary: "まとまりの境界、内側余白、クリック領域をカードとして定義する。",
  tldr: {
    lead: "カードは容器であり、中に操作を詰め込む箱ではない",
    body: "Media → Title → Metadata → 必要ならひとつの行動の順で読ませます。内側の間隔はカード間より小さくし、角丸は R_inner = max(0, R_outer − padding) でそろえます。カード全体をひとつのタップ対象にし、比較目的の一覧ではリスト行も選びます。",
  },
  sharedPrinciples: [
    "カード内の操作は原則ひとつ。副次操作は詳細画面へ寄せる。",
    "gap_within_card < gap_between_cards でまとまりを示す。",
    "同心円状の角丸で入れ子の面を整える。",
    "画像で選ぶ場面はカード、属性を縦に比べる場面はリスト行を検討する。",
  ],
  termIds: [
    "card-ui",
    "card-anatomy",
    "concentric-corner-radius",
    "nested-interactive-elements",
    "card-elevation",
    "list-row",
    "card-aspect-ratio",
  ],
  demos: [
    {
      id: "card-layout",
      title: "具体例：Before / After のカード",
      caption:
        "Before と After を切り替えて、同じレシピのカードを比べられます。カードの中の要素は実際に押せます。",
      file: "demos/CardLayoutDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "card-or-row",
      title: "同心円状の角丸と、カードかリスト行か",
      caption:
        "外側の角丸 20px、内側の余白 12px のとき、内側の角丸を 8px にすると、外側と内側の曲線の間隔が一定になり、角が自然にそろいます。",
      file: "demos/CardOrRowDemo.tsx",
      hasBeforeAfter: false,
      keyboardOperable: true,
      respectsReducedMotion: true,
      placement: "followup",
    },
  ],
  mechanism: {
    problem:
      "情報と小さなボタンを詰め込むとすべてが同じ強さで競い、入れ子のタップで誤操作が起きます。余白が狭く角丸がばらつくと雑に見えます。",
    cognitiveOrStructural:
      "近い要素はひとつのまとまりとして知覚されます。視線は強い要素から弱い要素へ流れ、曲線の間隔が一定だと安定して見えます。",
    whyItSolves:
      "順序とスロットを固定し、補助情報を絞り、タップ対象をひとつにすると判断と誤操作が減ります。比較にはリスト行が向きます。",
    practicalPrinciples:
      "角丸と余白はトークンで関係づけ、Media の縦横比をそろえ、エレベーションは背景との差が小さいとき境界線で補う。",
  },
  engineering: {
    conclusion:
      "余白・角丸の関係・入れ子のタップ対象は検知できるが、載せる情報の選択とカードかリスト行かは文脈判断が必要。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "内側の余白が基準未満",
        detect: "possible",
        autofix: "partial",
        tools: ["spacing-check", "computed padding"],
        notes: "トークン値へ置き換え可能。",
      },
      {
        target: "角丸が R_outer = R_inner + padding に合わない",
        detect: "partial",
        autofix: "partial",
        tools: ["border-radius 計測"],
        notes: "内側を計算値にそろえられる。",
      },
      {
        target: "入れ子のタップ対象",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe nested-interactive", "DOM 走査"],
        notes: "残す操作はプロダクト判断。",
      },
      {
        target: "カードとリスト行の選択",
        detect: "impossible",
        autofix: "impossible",
        tools: ["レビュー"],
        notes: "一覧の目的による。",
      },
    ],
    rootCauses: [
      "補助情報のうち何が必要かは利用場面に依存する。",
      "副次操作をカード内に置くかはプロダクト方針による。",
      "影か境界線かはブランドとテーマによる。",
    ],
    realisticApproach: "寸法・角丸・入れ子は CI で検査し、情報量とリスト行の選択はレビューで守る。",
  },
  checklist: [
    "中身が Media → Title → Metadata → ひとつの行動の順で、補助情報が2〜3項目に絞られているか。",
    "カード全体がひとつのタップ対象で、内側に小さなボタンが重なっていないか。内側余白は十分か。",
    "内側角丸が外側角丸 − 余白か。その一覧は画像で選ぶか属性比較かに合った形か。",
  ],
  relatedThemeIds: ["01", "17", "37", "41"],
  sourceIds: [
    "material-3-cards",
    "apple-hig-layout",
    "apple-hig-lists",
    "wcag-target-size-minimum",
  ],
  designEngineering: {
    verdict:
      "角丸・余白・列数・画像高さ・面の差は計算できる。載せる情報とカードかリスト行かは人が判断する。",
    summary:
      "R_inner = max(0, R_outer − padding)、n = max(1, floor((W + gutter)/(W_min + gutter)))、gap_within < gap_between、H_media = W × ratioH/ratioW。",
    formalizableShare: 0.68,
    definitions: [
      { term: "R_inner", meaning: "内側メディアの角丸。max(0, R_outer − padding_card)。" },
      { term: "n", meaning: "グリッド列数。容器幅と最小カード幅・gutter から求める。" },
      { term: "ΔL", meaning: "カード面と背景の明度差。|L_card − L_bg|。" },
    ],
    codeExample: {
      language: "typescript",
      title: "カード寸法と角丸",
      source: `const innerRadius = (outer: number, padding: number) => Math.max(0, outer - padding);
function columns(containerW: number, minCardW: number, gutter: number): number {
  return Math.max(1, Math.floor((containerW + gutter) / (minCardW + gutter)));
}
const mediaHeight = (width: number, ratioW: number, ratioH: number) =>
  (width * ratioH) / ratioW;`,
    },
    boundary: {
      computable: [
        "同心円状角丸の関係",
        "カード内 gap < カード間 gap",
        "列数とカード幅",
        "Media 縦横比からの高さ",
        "入れ子 interactive の有無",
      ],
      tunable: ["padding_card 12〜24", "16:9 / 4:3 の選択", "影か境界線か"],
      humanJudgment: [
        "残す補助情報の選択",
        "カードかリスト行か",
        "カード全体タップで開く画面",
        "副次操作をどこに置くか",
      ],
    },
    lanes: {
      ios: {
        notes: "pt 単位の CardRadius と aspectRatio。",
        formula: "R_inner = max(0, R_outer − padding)",
      },
      android: {
        notes: "Card onClick と shape の入れ子。",
        formula: "minTouch = 48dp",
      },
    },
  },
} satisfies CompleteTheme;
