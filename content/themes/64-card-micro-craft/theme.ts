import type { CompleteTheme } from "../../../schema/theme";

const CARD_CRAFT_TS = `export const innerRadius = (outer: number, padding: number) =>
  Math.max(0, outer - padding);

export const mediaHeight = (width: number, ratioW: number, ratioH: number) =>
  (width * ratioH) / ratioW;

/** hover lift in px (fine pointer only) */
export const hoverLiftPx = 2;`;

export const theme = {
  id: "64",
  slug: "64-card-micro-craft",
  status: "complete",
  category: "components-craft",
  title: { ja: "カードの細部解剖", en: "Card Micro-Craft" },
  summary:
    "入れ子角丸・表面の質感・Stretched Link・画像枠・高さ揃えなど、1枚のカードの表面と振る舞いを仕上げる。",
  tldr: {
    lead: "カードの anatomy の次は、表面・リンク・グリッド安定を 1 枚単位で閉じ込める",
    body: "R_inner = max(0, R_outer − padding)、多層シャドウ、Stretched Link、aspect-ratio、line-clamp、ホバー lift 2px、等高グリッドで一覧の品格と操作性を上げます。",
  },
  sharedPrinciples: [
    "同心角丸と多層影で面を整え、単一の濃い影を避ける。",
    "主操作は Stretched Link ひとつ。内部に小さなボタンを置かない。",
    "aspect-ratio と line-clamp でグリッド高さを予測可能にする。",
    "hover lift は fine pointer のみ 2px、reduced motion では translate オフ。",
  ],
  termIds: [
    "nested-card-radius",
    "layered-card-shadow",
    "stretched-card-link",
    "card-media-aspect",
    "card-line-clamp",
    "card-hover-lift",
    "card-grid-equal-height",
  ],
  demos: [
    {
      id: "card-craft-lab",
      title: "具体例① 角丸・多層影・ホバー lift",
      caption:
        "Before / After で同半径の入れ子と単一影、hover なしと lift 2px＋影強化を比べられます。",
      file: "demos/CardCraftLabDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "card-stretched-link",
      title: "具体例② 入れ子ボタンと Stretched Link",
      caption:
        "小さな「詳細」ボタンが重なる Before と、全面リンクの After をフォーカス順で確認できます。",
      file: "demos/CardStretchedLinkDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "card-resilience",
      title: "具体例③ 縦横比・line-clamp・等高グリッド",
      caption:
        "高さばらつきの Before と、aspect-ratio・2行 clamp・フッター下揃えの After グリッドを比較できます。",
      file: "demos/CardResilienceDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "角丸が揃わない・影が汚い・リンクとボタンが重なる・画像比率がばらつくと、一覧が雑に見え誤タップが増えます。",
    cognitiveOrStructural:
      "曲率の連続性と影の層が品質信号になり、タップ対象が複数あると視線と指が迷います。高さの予測可能性は比較を楽にします。",
    whyItSolves:
      "公式とパターン（Stretched Link・aspect-ratio・clamp）で 1 枚の完成度を上げると、グリッド全体が安定します。",
    practicalPrinciples:
      "カードコンポーネントが inner 半径と影トークンを自動計算し、リンクはルートに一枚だけ。",
  },
  engineering: {
    conclusion:
      "角丸関係・aspect-ratio・nested-interactive・line-clamp 行数は検知可能。載せるメタの選択は人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "R_inner 公式不一致",
        detect: "possible",
        autofix: "partial",
        tools: ["border-radius 計測"],
        notes: "CSS 変数で修正。",
      },
      {
        target: "入れ子 interactive",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe"],
        notes: "Stretched Link へ統合は設計変更。",
      },
      {
        target: "aspect-ratio 未指定",
        detect: "possible",
        autofix: "partial",
        tools: ["CLS", "Lint"],
        notes: "比率はデザイン選択。",
      },
    ],
    rootCauses: [
      "メタデータの取捨選択は画面目的による。",
      "lift 量はブランドモーションに依存。",
    ],
    realisticApproach: "寸法・リンク・比率を CI、情報設計はレビュー。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe"],
      impossibleReason: "影の主観的な自然さ。",
      guardrails: [
        "stretched-link ::after と z-index 分離。",
        "@media (hover: hover) で translateY(-2px)。",
      ],
      codeExample: {
        language: "css",
        title: "Stretched Link",
        source: `.card-stretched { position: relative; }
.card-stretched a::after {
  position: absolute; inset: 0; content: "";
}
.card-stretched .badge { position: relative; z-index: 1; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "グリッド列数は容器幅次第。",
      guardrails: ["aspect-ratio on media", "単一 onClick ルート"],
      codeExample: {
        language: "css",
        title: "メディア比率予約",
        source: `.card__media { aspect-ratio: 4 / 3; width: 100%; object-fit: cover; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview"],
      impossibleReason: "shadow の層数は HIG とブランドの折衷。",
      guardrails: ["innerRadius 引数", "NavigationLink で行全体"],
      codeExample: {
        language: "swift",
        title: "同心角丸",
        source: `let inner = max(0, outerRadius - padding)
AsyncImage(...).clipShape(RoundedRectangle(cornerRadius: inner))`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "グリッド最小幅の選択。",
      guardrails: ["Card(onClick)", "Modifier.aspectRatio"],
      codeExample: {
        language: "kotlin",
        title: "等高行",
        source: `LazyVerticalGrid { items { Card(Modifier.fillMaxHeight()) { Column(Modifier.fillMaxHeight()) {
  Text(title, maxLines = 2); Spacer(Modifier.weight(1f)); Text(price)
} } } }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["多層影と hover lift", "Stretched Link"],
      constraints: ["focus-visible はカード外周"],
      interactions: ["Enter でリンク起動"],
      detectionNotes: "nested-interactive と hover メディアクエリ",
      sourceIds: ["css-stretched-link", "material-3-cards", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["active フィードバック", "aspect-ratio"],
      constraints: ["hover なし"],
      interactions: ["カード全体タップ"],
      detectionNotes: "390px CLS",
      sourceIds: ["web-vitals-cls", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["inner clip", "lineLimit"],
      constraints: ["Dynamic Type"],
      interactions: ["VoiceOver 順序"],
      detectionNotes: "Preview 角丸",
      sourceIds: ["apple-hig-layout", "apple-hig-lists"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Card onClick", "grid fillMaxHeight"],
      constraints: ["ripple 全面"],
      interactions: ["TalkBack heading"],
      detectionNotes: "aspectRatio テスト",
      sourceIds: ["material-3-cards", "material-3"],
    },
  },
  checklist: [
    "R_inner 公式と多層影がトークン化されているか。",
    "Stretched Link 一枚で入れ子 interactive がないか。",
    "aspect-ratio・line-clamp・等高がグリッドで効いているか。",
  ],
  relatedThemeIds: ["42", "63", "53", "56"],
  sourceIds: [
    "css-stretched-link",
    "mdn-line-clamp",
    "material-3-cards",
    "web-vitals-cls",
    "apple-hig-layout",
  ],
  designEngineering: {
    verdict: "角丸・影層・比率・clamp 行数・lift px は計算できる。メタの選択は人が決める。",
    summary: "R_inner = max(0,R−p)；lift=2px；aspect 固定；clamp lines=2；grid stretch + footer auto margin。",
    formalizableShare: 0.72,
    definitions: [
      { term: "R_inner", meaning: "メディア角丸。max(0, R_outer − padding_card)。" },
      { term: "lift", meaning: "hover 時の translateY。既定 −2px。" },
    ],
    codeExample: {
      language: "typescript",
      title: "角丸・メディア高・lift",
      source: CARD_CRAFT_TS,
    },
    boundary: {
      computable: ["同心角丸", "aspect-ratio", "line-clamp 行数", "nested-interactive", "lift 2px"],
      tunable: ["影層の不透明度", "4:3 vs 16:9", "clamp 2 vs 3 行"],
      humanJudgment: ["載せるメタ", "カード vs リスト", "バッジの要否"],
    },
    lanes: {
      ios: { notes: "innerRadius 引数。", formula: "R_inner = max(0, R_outer − padding)" },
      android: { notes: "fillMaxHeight grid。", formula: "H_media = W×ratioH/ratioW" },
    },
  },
} satisfies CompleteTheme;