import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "24",
  slug: "24-quality-systems",
  status: "complete",
  category: "systems-quality",
  title: { ja: "プロダクト一貫性と品質を仕組みで守る方法", en: "Quality Systems" },
  summary:
    "デザインガバナンスと多層防御（トークン・Lint・視覚回帰・批評・テレメトリ）で一貫性を保ち、デザイン負債と AI スロップ UI の混入を防ぐ。",
  tldr: {
    lead: "人の善意だけに頼らず、漏れが次の層で止まるパイプを組む",
    body: "L1 トークンから L5 計測まで役割の違うゲートを重ねます。単一の E2E やデザインレビューだけでは、暗黙の直書きや breakpoint 崩れ、目的ズレの UI が通過します。",
  },
  sharedPrinciples: [
    "トークンとコンポーネント API が先、ページ直書きは例外申請制にする。",
    "静的 Lint と視覚回帰は CI で必須、人の批評は Lint が拾えない文脈に集中させる。",
    "テレメトリはリリース後の最終層として、レイジタップや離脱悪化をアラートする。",
    "AI 生成 UI はガードレールを通し、同じパターンのスロップをテンプレ禁止で抑える。",
  ],
  termIds: [
    "design-governance",
    "defense-in-depth",
    "visual-regression",
    "design-debt",
    "ai-slop-ui",
  ],
  demos: [
    {
      id: "quality-layers",
      title: "具体例：品質レイヤーの Before / After",
      caption:
        "人頼みのみと L1〜L5 の多層防御を切り替え、トークン・Lint・視覚回帰・批評・計測の漏れの差を確認できます。",
      file: "demos/QualityLayersDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "成長するチームと AI 補助で画面が増えると、色の直書き・余白のバラつき・似たような無意味なカード UI が積み上がり、修正コストが指数化します。",
    cognitiveOrStructural:
      "人間の注意は有限で、毎 PR の目視だけでは組み合わせ爆発を追えません。層ごとに異なるクラスの欠陥を機械と人で分担します。",
    whyItSolves:
      "defense-in-depth により、トークン逸脱は Lint で、見た目の微妙な崩れは VRT で、目的適合は批評と指標で順に遮断できます。",
    practicalPrinciples:
      "新規パターンはデザインシステムに昇格させてから量産し、例外は期限付きデットとして可視化します。",
  },
  engineering: {
    conclusion:
      "トークン・コントラスト・VRT は大半を自動化できるが、AI スロップの気配や体験の一貫性は人間の批評と指標が必要。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "スペーシング・色のデザイントークン逸脱",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "Design Token Lint", "custom ESLint"],
        notes: "直書き hex は置換しやすい。",
      },
      {
        target: "視覚回帰（ライト/ダーク・代表 breakpoint）",
        detect: "possible",
        autofix: "impossible",
        tools: ["Playwright screenshot", "Chromatic", "Percy"],
        notes: "差分検知は自動、判断は人。",
      },
      {
        target: "アクセシビリティ名・役割・コントラスト",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core", "eslint-plugin-jsx-a11y"],
        notes: "一部は autofix 可能。",
      },
      {
        target: "AI 生成による意味の薄いカード/grid 乱用",
        detect: "impossible",
        autofix: "impossible",
        tools: ["デザイン批評", "HEART ガードレール"],
        notes: "意味評価は自動不可。",
      },
    ],
    rootCauses: [
      "締切でトークンを迂回し、後から直す工数が見積もられない。",
      "VRT のベースライン更新がレビューなく行われ、退化が常態化する。",
      "コンポーネントカタログと本番 UI の乖離が監視されていない。",
    ],
    realisticApproach:
      "CI で token/a11y/VRT を必須化し、失敗はデザインデットチケット化。批評と telemetry でリリース後を監視する。",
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
    "色・余白・タイポがトークン経由のみで、直書き例外がチケット化されているか。",
    "PR で a11y Lint と視覚回帰がグリーンで、ベースライン更新がレビューされているか。",
    "リリース後にレイジタップ・離脱・エラー率のアラートが設計変更と紐づいているか。",
  ],
  relatedThemeIds: ["23", "25", "01", "19"],
  sourceIds: ["wcag-contrast-minimum", "nng-heuristics", "material-3", "apple-hig"],
} satisfies CompleteTheme;
