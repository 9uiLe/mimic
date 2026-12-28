import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "27",
  slug: "27-dark-mode-elevation",
  status: "complete",
  category: "visual-brand",
  title: { ja: "ダークモードとエレベーション設計", en: "Dark Mode & Elevation" },
  summary:
    "単純な白黒反転がなぜ破綻するのかを理解し、面輝度の段階と彩度調整・セマンティックトークンによる破綻しないダークモード設計を学ぶ。",
  tldr: {
    lead: "ダークモードは『色の反転』ではなく『光と奥行きの再設計』",
    body: "暗い背景ではドロップシャドウがほとんど見えない。手前の面ほど少しずつ明るくする Elevation、1px の繊細なボーダー、ハレーションを起こさないテキスト階層と低彩度アクセントを組み合わせるのが標準手法。",
  },
  sharedPrinciples: [
    "Base → Subtle → Elevated の3段階で面輝度を上げ、影だけに頼らない。",
    "テキストは primary / secondary / tertiary に分け、純白 on 純黒を避ける。",
    "画面コードに Hex や .white / .black を書かず、役割トークンだけを参照する。",
    "アイコン・ロゴ・写真は両モードで視認性を確認する。",
  ],
  termIds: [
    "darkmode-elevation",
    "darkmode-halation",
    "darkmode-desaturation",
    "darkmode-ios-semantic",
    "darkmode-semantic-tokens",
    "darkmode-hairline-border",
  ],
  demos: [
    {
      id: "dark-elevation",
      title: "具体例：3層サーフェスの Before / After",
      caption:
        "単純反転・同輝度と段階的エレベーションを切り替え、カードが手前にあるか比較できます。",
      file: "demos/DarkElevationDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ライトモードではドロップシャドウだけでカードの前後が伝わるが、ダークでは黒い影が溶け、モーダルやカードが背景と同化する。",
    cognitiveOrStructural:
      "暗所では瞳孔が開き、過剰な白文字や高彩度原色がにじみやすい（ハレーション）。脳は明るい面を手前にあると解釈する。",
    whyItSolves: "面輝度の段階とテキスト階層を揃えると、影に頼らず Z 軸と視認性を両立できる。",
    practicalPrinciples:
      "色指定はすべてトークン層に集約し、画像やアイコンも暗背景で沈まないか必ず両モードで確認する。",
  },
  engineering: {
    conclusion:
      "ハードコード色とコントラスト比違反は自動検知できるが、面の奥行きバランスと美しい彩度調整は機械修正できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "Color.white / Hex 直書きの混入",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "SwiftLint custom_rules"],
        notes: "セマンティックトークン以外を禁止できる。",
      },
      {
        target: "ダーク時のテキスト・コントラスト比（WCAG AA）",
        detect: "possible",
        autofix: "impossible",
        tools: ["トークン JSON 相対輝度計算", "axe-core"],
        notes: "比は計算できるが自動変色は階層を壊す。",
      },
      {
        target: "ライト/ダーク両モードの視覚退行",
        detect: "possible",
        autofix: "impossible",
        tools: ["Playwright", "swift-snapshot-testing"],
        notes: "スナップショットで退行を検知。",
      },
      {
        target: "ハレーション感・画像との馴染み",
        detect: "impossible",
        autofix: "impossible",
        tools: ["OLED 実機レビュー"],
        notes: "知覚コントラストは数値化しきれない。",
      },
    ],
    rootCauses: [
      "単純な明度反転では影の消失・彩度の眩しさ・Elevation の逆転を解決できない。",
      "OLED と LCD、屋内と屋外で同じトークンでも知覚コントラストが変わる。",
      "透過 PNG の黒ロゴが暗背景で消える問題は静的色チェックだけでは拾いにくい。",
    ],
    realisticApproach:
      "Lint とトークン CI で直書き色とコントラスト下限を守り、3段階の面輝度差はダーク専用スナップショットと実機でレビューする。",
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
    "ダークでモーダル・シート・カードが背面と分離し、面輝度差または1pxボーダーで境界が分かるか。",
    "画面コードに .white / .black / Hex 直書きがなく、役割ベースのセマンティックトークンだけか。",
    "ロゴ・アイコン・アクセントが暗背景で沈んだり眩しすぎたりしていないか。",
  ],
  relatedThemeIds: ["05", "15", "18", "37"],
  sourceIds: [
    "material-3-dark-theme",
    "material-3-elevation",
    "apple-hig-dark-mode",
    "wcag-contrast-minimum",
  ],
} satisfies CompleteTheme;
