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
      title: "具体例：カードの Before / After とカード・リストの比較",
      caption:
        "Before / After とカードグリッド・リスト行を切り替え、余白・階層・タップ対象・角丸の差を比べられます。",
      file: "demos/CardLayoutDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe-core"],
      impossibleReason: "載せるメタデータの選択は文脈判断。",
      guardrails: [
        "article またはリンクでカード全体をひとつのフォーカス対象にする。",
        "border-radius と padding を CSS 変数で R_inner を計算する。",
      ],
      codeExample: {
        language: "css",
        title: "同心円状の角丸トークン",
        source: `.card {
  --card-r-outer: 16px;
  --card-padding: 16px;
  --card-r-inner: max(0px, calc(var(--card-r-outer) - var(--card-padding)));
  border-radius: var(--card-r-outer);
  padding: var(--card-padding);
}
.card__media { border-radius: var(--card-r-inner); }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px", "axe target-size"],
      impossibleReason: "画像主導か数値比較かは画面目的による。",
      guardrails: [
        "カード全体をタップ対象にし min-height 44px を満たす。",
        "グリッド列数は min(cardWidth) と gutter から計算する。",
      ],
      codeExample: {
        language: "css",
        title: "カードグリッドの列数",
        source: `.card-grid {
  display: grid;
  gap: var(--space-16);
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Xcode Preview", "Accessibility Inspector"],
      impossibleReason: "HIG のリストとカードの使い分けは内容次第。",
      guardrails: [
        "Button + plain でカード全体をタップ対象にし contentShape を広げる。",
        "CardRadius.inner = max(0, outer - padding) を enum で固定する。",
      ],
      codeExample: {
        language: "swift",
        title: "SwiftUI のカード角丸",
        source: `enum CardRadius {
  static let outer: CGFloat = 16
  static let padding: CGFloat = 16
  static var inner: CGFloat { max(0, outer - padding) }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Accessibility Scanner"],
      impossibleReason: "Material Card と ListItem の選択は情報設計による。",
      guardrails: [
        "Card の onClick で全体をタップ対象にし、内部に IconButton を重ねない。",
        "RoundedCornerShape(outer) と padding から内側 shape を計算する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose のカードクリック",
        source: `Card(onClick = onOpen, modifier = Modifier.fillMaxWidth()) {
  Column(Modifier.padding(16.dp)) { /* Media, title, meta */ }
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "カードは article + 単一のリンクまたは button で全体を操作可能にする。",
        "hover で面の差を少し強め、focus-visible で位置を示す。",
      ],
      constraints: [
        "ネストした button / a は HTML の対話モデルと衝突する。",
        "画像に alt を付け、装飾は空 alt にする。",
      ],
      interactions: [
        "Enter でカード全体が開き、Tab で次のカードへ移る。",
        "Pressed は :active で返す。",
      ],
      detectionNotes: "axe と Playwright で nested-interactive と padding を検査する。",
      sourceIds: ["material-3-cards", "wcag-name-role-value", "apple-hig-layout"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "1〜2列のグリッドで Media の縦横比を揃える。",
        "タップはカード全体、44px 以上の当たり判定。",
      ],
      constraints: ["狭い幅ではリスト行へ切り替える検討が必要。", "長いタイトルは2行で揃える。"],
      interactions: ["カード全体が反応し、内側の小ボタンは使わない。"],
      detectionNotes: "390px で bounding box と余白トークンを確認する。",
      sourceIds: ["wcag-target-size-minimum", "material-3-cards"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "List では行、画像で選ぶ一覧では LazyVGrid と Card を使い分ける。",
        "accessibilityElement(children: .combine) でカードをひとまとめに読む。",
      ],
      constraints: [
        "Dynamic Type でタイトル2行の高さを確保。",
        "Safe Area 内でグリッド gutter を一定に。",
      ],
      interactions: ["VoiceOver で「レシピの詳細を開きます」など hint を付ける。"],
      detectionNotes: "Preview で最大 Dynamic Type と角丸関係を確認。",
      sourceIds: ["apple-hig-lists", "apple-hig-accessibility"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Elevated Card と ListItem を目的で使い分ける。",
        "48dp タップと ripple で押下を返す。",
      ],
      constraints: [
        "フォントスケール拡大時も Media 比を維持。",
        "TalkBack でカード全体を1ノードに。",
      ],
      interactions: ["カード onClick で詳細へ、内部 IconButton は避ける。"],
      detectionNotes: "Compose semantics と elevation を UI Test で確認。",
      sourceIds: ["material-3-cards", "material-3-layout"],
    },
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
