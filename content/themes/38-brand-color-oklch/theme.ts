import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "38",
  slug: "38-brand-color-oklch",
  status: "complete",
  category: "visual-brand",
  title: {
    ja: "ブランドカラー設計と配色システム",
    en: "Brand Color & OKLCH",
  },
  summary: "60-30-10 と OKLCH で配色を体系化する。",
  tldr: {
    lead: "ブランド色は「たくさん使う色」ではなく、「最も伝えたい場所だけに使う色」",
    body: "土台約60%、ティント面約30%、ブランドそのもの約10%に抑え、50〜950 のトーナルスケールと役割トークンで状態色と分離する。テーマ05がコントラスト、27がダークモードの面、51が選色の手前を扱うのに対し、ここでは展開済みブランドの配分と体系を扱う。",
  },
  sharedPrinciples: [
    "画面では background・surface・brandPrimary・statusDanger など役割名だけを使う。",
    "1画面のブランド色塗りボタンは原則1つ。副次操作は枠線や文字だけにする。",
    "OKLCH と color-mix でランプを作り、ライト／ダーク両方で各段階の上の文字を確認する。",
    "エラー・成功・警告はブランド色と色相を分け、意味の衝突を防ぐ。",
  ],
  termIds: [
    "brand-color-system",
    "rule-60-30-10",
    "tonal-scale",
    "oklch",
    "tinted-neutrals",
    "color-harmony",
  ],
  demos: [
    {
      id: "brand-color-palette",
      title: "具体例：ブランドカラーと配色比率のプレイグラウンド",
      caption:
        "Before / After と surface・accent・destructive の役割ハイライトで、60-30-10 と OKLCH ランプの差を比べられます。",
      file: "demos/BrandColorPaletteDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ブランドらしさを出すために背景・カード・バッジ・ボタンをすべてブランド色にすると、どこも同じ強さになり主要操作が埋もれ、長時間利用で目が疲れる。",
    cognitiveOrStructural:
      "強調は周囲との差で生まれる。ブランド色の面積を抑え、残りをティント・ニュートラルにすると無彩色より統一感が出る。トーナルスケールは強さの選択肢、セマンティック分離は意味の衝突を防ぐ。",
    whyItSolves:
      "60-30-10 は面積配分、OKLCH ランプは知覚的に均等な段階、役割トークンは実装の一貫性を与える。画面ごとに色を選び直さず、ブランドと操作の優先順位を両立できる。",
    practicalPrinciples:
      "パレットに 50〜950 を持ち、キャンペーン以外は塗りボタンを1つに絞る。ブランドが赤や緑のときは状態色との見分けを特に確認する。",
  },
  engineering: {
    conclusion:
      "トークン外の色とコントラスト不足は検出できるが、ブランド色が多すぎるか・配色がブランドらしいかは面積測定と人の感じ方に依存する。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "トークン外の色の直接指定",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "カスタム OKLCH トークン Lint"],
        notes: "近いトークンへの置換候補は出せるが、役割の選択は人が行う。",
      },
      {
        target: "文字と背景のコントラスト比",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core", "schema/tokens の輝度検証"],
        notes: "比率は計算できる。どの段階へ寄せるかは判断が要る。",
      },
      {
        target: "ブランド色が占める面積の割合",
        detect: "partial",
        autofix: "impossible",
        tools: ["Playwright 描画面積の集計"],
        notes: "画像やイラストの色との区別が難しい。",
      },
      {
        target: "ブランド色と状態色の混同",
        detect: "partial",
        autofix: "impossible",
        tools: ["OKLCH 色相差スクリプト"],
        notes: "色相が近いことは測れるが、文脈上の意味は読めない。",
      },
      {
        target: "配色がブランドの印象に合うか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["デザインレビュー"],
        notes: "ブランドの性格や利用者の期待に依存する。",
      },
      {
        target: "強調すべき操作がひとつに絞れているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["画面目的の判断"],
        notes: "行動の優先順位が必要。",
      },
    ],
    rootCauses: [
      "写真・グラフなど UI 以外の色をどう数えるかで「ブランド色が多い」判定が変わる。",
      "60-30-10 は目安であり、意図的にブランド面を広げる画面もある。",
      "コントラスト自動調整がブランド印象や階層を別の場所で崩すことがある。",
    ],
    realisticApproach:
      "静的解析と axe でトークンとコントラストを止め、塗りボタン数と面積比率はスクリーンショットレビューで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["CSS カスタムプロパティ", "color-mix(in oklch)", "Stylelint", "axe-core"],
      impossibleReason: "配色がブランドらしいかは文化と業界の文脈に依存する。",
      guardrails: [
        "Design Tokens の color ロールを CSS 変数へエクスポートし、コンポーネントは var(--color-*) だけを参照する。",
        "50〜400 は bg へ、600〜950 は ink へ mix したランプを tokens.json に置く。",
      ],
      codeExample: {
        language: "css",
        title: "Web のセマンティック色と OKLCH mix",
        source: `:root {
  --brand-500: oklch(0.34 0.12 250);
  --color-surface: color-mix(in oklch, var(--brand-500) 6%, var(--color-bg-subtle));
}
.cta-primary { background: var(--brand-500); color: var(--color-on-accent); }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "axe-core color-contrast"],
      impossibleReason: "太陽光下の感じ方など環境依存の印象は機械には測れない。",
      guardrails: [
        "320px 幅でもブランド塗りボタンが1つに読めるコントラストを保つ。",
        "警告・エラー色はブランド accent と別トークンにする。",
      ],
      codeExample: {
        language: "css",
        title: "モバイル Web の 60-30-10",
        source: `.screen { background: var(--color-bg); }
.card { background: var(--color-surface); }
.badge { background: color-mix(in oklch, var(--brand-500) 12%, var(--color-bg)); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Asset Catalog 色セット", "SwiftUI .tint", "Accessibility Inspector"],
      impossibleReason: "Dynamic Type とダークモードの組み合わせ全部を自動で美しくはできない。",
      guardrails: [
        "AppColor のような enum で役割名だけを画面に渡す。",
        "Brand 50〜950 をライト／ダーク別に登録し Preview で swatch 一覧する。",
      ],
      codeExample: {
        language: "swift",
        title: "SwiftUI のセマンティックカラー",
        source: `enum AppColor {
  static let background = Color("Background")
  static let surface = Color("SurfaceTinted")
  static let brandPrimary = Color("BrandPrimary")
  static let statusDanger = Color("StatusDanger")
}
// ブランド色は最も押してほしい操作にだけ .tint(AppColor.brandPrimary)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["MaterialTheme.colorScheme", "Compose Material 3 tonal palettes"],
      impossibleReason: "Dynamic color 由来の面がブランド方針とずれるかは文脈判断。",
      guardrails: [
        "seedColor から生成的なランプを作り、primary / error を別ロールに固定する。",
        "surfaceContainer ロールで 30% 面を表現し primary は CTA だけに使う。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose Material 3 のロール分離",
        source: `MaterialTheme(colorScheme = lightScheme) {
  Surface(color = MaterialTheme.colorScheme.surface) {
    Button(onClick = {}, colors = ButtonDefaults.buttonColors(
      containerColor = MaterialTheme.colorScheme.primary
    )) { Text("開始") }
  }
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "CSS 変数と color-mix(in oklch) でティント面とランプを一元管理する。",
        "広い画面でもカード面は subtle トーンに留め、ブランドは CTA に集約する。",
      ],
      constraints: [
        "ダークモードでは同じ役割名で別の OKLCH 値を用意する。",
        "グラフやマーケ画像の色はトークン外になりやすい。",
      ],
      interactions: [
        "ホバーとフォーカスは accent-soft など段階を変えて、塗り面積を増やしすぎない。",
        "キーボードフォーカスリングはブランド色でもコントラストを満たす。",
      ],
      detectionNotes: "Stylelint と axe-core、Playwright でトークン参照とコントラストを検査する。",
      sourceIds: ["mdn-oklch", "mdn-color-mix", "material-3-color", "wcag-contrast-minimum"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "スクロール画面全体で土台 60% を bg に保ち、カードを tinted surface にする。",
        "ステータスバーやブラウザ UI との同色連続に注意する。",
      ],
      constraints: ["320px 幅でバッジと CTA が同色に見えないよう段階を分ける。"],
      interactions: ["片手操作で主 CTA が視覚的に最下段でも最も目立つ。"],
      detectionNotes: "390px Playwright と axe でコントラストと filled ボタン数を見る。",
      sourceIds: ["mdn-color-mix", "wcag-use-of-color", "material-3-color"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        'Asset Catalog の命名を役割ベースにし、SwiftUI は Color("Role") のみ使う。',
        "ライト／ダークと Elevated の surface を別スウォッチにする。",
      ],
      constraints: ["Dynamic Type 最大でも CTA ラベルが brandPrimary 上で読める。"],
      interactions: ["ボタン .borderedProminent の tint を brandPrimary 1箇所に絞る。"],
      detectionNotes:
        "Preview スウォッチと Accessibility Inspector で各段階のコントラストを確認する。",
      sourceIds: ["apple-hig", "mdn-oklch", "material-3-color"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material 3 の primary / error / surfaceContainer ロールをブランド方針にマップする。",
        "動的カラーを使う場合もマーケ用スクリーンショット色を固定トークンで上書きできるようにする。",
      ],
      constraints: ["フォルダブル幅でもランプの最濃段がインクとして使える。"],
      interactions: ["FAB と filled ボタンが両方 primary 塗りにならないよう優先度を設計する。"],
      detectionNotes: "Compose Preview の複数テーマと Accessibility Scanner を使う。",
      sourceIds: ["material-3-color", "android-compose-a11y", "wcag-contrast-minimum"],
    },
  },
  checklist: [
    "1画面でブランド色の塗りが主要行動ひとつに絞られているか。背景・カード・バッジに同時に広がっていないか。",
    "色が役割トークンで指定され、生の値や無関係なグレー直書きがないか。",
    "ブランドとエラー・成功・警告が見分けられ、ライト／ダークで淡い面の上の文字が読めるか。",
  ],
  relatedThemeIds: ["05", "17", "27", "51"],
  sourceIds: [
    "mdn-oklch",
    "mdn-color-mix",
    "material-3-color",
    "wcag-contrast-minimum",
    "wcag-use-of-color",
  ],
} satisfies CompleteTheme;
