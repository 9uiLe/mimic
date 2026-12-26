import type { CompleteTheme } from "../../../schema/theme";

const SWIFT_CONCENTRIC = `struct ConcentricCard<Content: View>: View {
    let outerRadius: CGFloat
    let padding: CGFloat
    @ViewBuilder let content: (_ innerRadius: CGFloat) -> Content

    var body: some View {
        let innerRadius = max(0, outerRadius - padding)
        content(innerRadius)
            .padding(padding)
            .background(
                .background,
                in: RoundedRectangle(cornerRadius: outerRadius, style: .continuous)
            )
    }
}`;

export const theme = {
  id: "53",
  slug: "53-optical-alignment-detail",
  status: "complete",
  category: "visual-brand",
  title: {
    ja: "光学補正とディテールの仕上げ",
    en: "Optical Alignment",
  },
  summary:
    "幾何的な中央ではなく、見た目の重心・入れ子角丸・オーバーシュートで揃える。数値は正しくても素人っぽく見えるズレを、式とトークンで再現可能にする。",
  tldr: {
    lead: "数値が正しい ≠ 揃って見える。視覚のクセを数pxと公式で先回りするのがクラフト",
    body: "再生三角形の光学オフセット、丸と四角のオーバーシュート、R_inner = max(0, R_outer − padding) の同心角丸、多層シャドウの4つを押さえると、レイアウトにミスがなくても完成度が一段上がる。機械で閉じ込められるルールと、200% 拡大レビューが要る領域を分ける。",
  },
  sharedPrinciples: [
    "非対称図形は bounding box 中央ではなく光学グリッド上のオフセット表で揃える。",
    "入れ子角丸は内外同じ半径にせず、R_inner = R_outer − padding をコンポーネント API で強制する。",
    "円・三角は同寸の四角より小さく見えるため、1〜3%（アイコンでは最大約11%）のオーバーシュートを許容する。",
    "影は1層の濃い black ではなく、2〜3層の薄い elevation トークンで重ねる。ダークでは面輝度差を優先する。",
  ],
  termIds: [
    "optical-alignment-visual-center",
    "overshoot-shape-balance",
    "nested-concentric-radius",
    "continuous-corner-squircle",
    "layered-elevation-shadow",
    "optical-icon-grid-24",
  ],
  demos: [
    {
      id: "optical-align-overshoot",
      title: "具体例① 光学アライメントとオーバーシュート",
      caption:
        "Before / After で再生三角形の位置と、四角・円の見た目の大きさの違いを比較できます。",
      file: "demos/OpticalAlignDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "nested-radius",
      title: "具体例② 入れ子角丸（同心角丸）",
      caption:
        "外側半径と余白を変え、内外同じ角丸による四隅の膨らみと、R_in = R_out − padding の差を見比べられます。",
      file: "demos/NestedRadiusDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "layered-shadow",
      title: "具体例③ 単一シャドウと多層シャドウ",
      caption: "同じカードでも、影の重ね方で汚れに見えるか自然な高さに見えるかが変わります。",
      file: "demos/LayeredShadowDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "座標もサイズも数学的に正しいのに、アイコンが偏って見えたり、カード内ボタンの角が不格好に見えたり、影が安っぽく見える。言語化できず感覚で直そうとして迷走しがち。",
    cognitiveOrStructural:
      "レイアウトエンジンは矩形を基準に整列するが、人間の視覚は面積重心・曲率の連続性・周囲とのコントラストで「揃い」を判断する。",
    whyItSolves:
      "ズレるパターンを公式（同心角丸・多層影・オフセット係数）とトークンに落とすと、センスだけに頼らず再現とレビューができる。",
    practicalPrinciples:
      "頻出パターン（再生、入れ子カード、フローティングカード）ごとにパラメータ表を作り、コンポーネントに閉じ込める。独自図形だけ拡大レビュー。",
  },
  engineering: {
    conclusion:
      "同心角丸・多層シャドウ・連続曲率指定は機械検知・自動計算できる。非対称アイコンや和文ベースラインの微調整は視覚評価が必要。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "入れ子角丸 R_inner = R_out − pad",
        detect: "possible",
        autofix: "partial",
        tools: ["CSS calc lint", "ConcentricCard / ContainerRelativeShape"],
        notes: "ラッパーで inner を渡す設計なら構造的に強制できる。",
      },
      {
        target: "単一の濃い box-shadow",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint elevation token", "design:gate"],
        notes: "生 shadow 禁止とトークン化。",
      },
      {
        target: "SwiftUI .continuous 角丸",
        detect: "possible",
        autofix: "partial",
        tools: ["SwiftLint custom"],
        notes: "style: .circular の単独使用を検知。",
      },
      {
        target: "非対称図形の光学重心",
        detect: "partial",
        autofix: "impossible",
        tools: ["SVG 面積重心スクリプト", "目視 200%"],
        notes: "線幅・鋭角の強調までは完全一致しない。",
      },
      {
        target: "文字＋アイコンのベースライン",
        detect: "impossible",
        autofix: "impossible",
        tools: ["実機レンダリングレビュー"],
        notes: "フォントごとのキャップハイト差は自動化困難。",
      },
      {
        target: "影の美的バランス（ダーク）",
        detect: "impossible",
        autofix: "impossible",
        tools: ["デザインレビュー", "OLED 実機"],
        notes: "輝度段階の好みは製品判断。",
      },
    ],
    rootCauses: [
      "ツールのデフォルトは幾何中心であり、視覚中心とは一致しない。",
      "内外同じ border-radius は実装が楽だが四隅の余白が不均一になる。",
      "1層シャドウで浮きを表現しようとすると不透明度を上げ、周囲が汚れる。",
    ],
    realisticApproach:
      "計算で一意のルールはコンポーネント API と CI に閉じ込め、独自アイコンとタイポの微調整だけデザインレビューで 200% 確認する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Stylelint", "Playwright", "design:gate"],
      impossibleReason: "独自イラストの重心と影の好みは DOM から決められない。",
      guardrails: [
        "ConcentricCard CSS 変数で R_inner を自動計算する。",
        "elevation トークンのみ許可し、単一濃い shadow を禁止する。",
      ],
      codeExample: {
        language: "css",
        title: "同心角丸を CSS 変数で維持",
        source: `[data-card] {
  --r-out: 16px;
  --pad: 8px;
  --r-in: max(0px, calc(var(--r-out) - var(--pad)));
  border-radius: var(--r-out);
  padding: var(--pad);
}
[data-card] .media {
  border-radius: var(--r-in);
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "axe-core"],
      impossibleReason: "狭い画面でも同じオフセットかは文脈による。",
      guardrails: [
        "再生ボタン等の光学オフセットを共有コンポーネント1つに集約する。",
        "390px で影より面階段を優先するトークンを確認する。",
      ],
      codeExample: {
        language: "css",
        title: "多層シャドウの elevation 例",
        source: `.elev-2 {
  box-shadow:
    0 1px 2px color-mix(in oklch, var(--color-ink) 6%, transparent),
    0 6px 16px color-mix(in oklch, var(--color-ink) 8%, transparent);
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftLint", "XCUITest"],
      impossibleReason: "Dynamic Type 後の微調整は画面次第。",
      guardrails: [
        "ConcentricCard で innerRadius を子に渡す。",
        "RoundedRectangle(style: .continuous) を標準にする。",
      ],
      codeExample: {
        language: "swift",
        title: "ConcentricCard",
        source: SWIFT_CONCENTRIC,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["detekt", "Compose UI Test"],
      impossibleReason: "RTL でのオフセット鏡像は製品ルール。",
      guardrails: [
        "inner = (outer - padding).coerceAtLeast(0) を Shape ファクトリに集約。",
        "Elevation + surfaceTint で単一濃影を避ける。",
      ],
      codeExample: {
        language: "kotlin",
        title: "同心角丸 Shape",
        source: `fun concentricShapes(outer: Dp, padding: Dp): Pair<RoundedCornerShape, RoundedCornerShape> {
    val inner = (outer - padding).coerceAtLeast(0.dp)
    return RoundedCornerShape(outer) to RoundedCornerShape(inner)
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "拡大レビュー用に光学グリッドオーバーレイを Storybook で使えるようにする。",
        "カード入れ子は R_inner 式を1箇所のトークンから配る。",
      ],
      constraints: ["単一濃い shadow のカードを量産しない。", "clip-path 連続曲率は性能に注意。"],
      interactions: ["ホバーで影が変わっても、静止状態で整列が完成していること。"],
      detectionNotes: "Playwright で3デモの Before/After を light/dark・1280px で axe。",
      sourceIds: ["mdn-border-radius", "mdn-box-shadow", "material-3"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "390px で再生ボタンとタブラベルの折り返しを確認。",
        "影より面階段で深さを出す。",
      ],
      constraints: ["光学オフセットが 44px 当たり判定を狭めない。"],
      interactions: ["prefers-reduced-motion で transform アニメを切る。"],
      detectionNotes: "390×844 で nested-radius ステッパーの target-size を計測。",
      sourceIds: ["wcag-target-size-minimum", "apple-hig-layout"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        ".continuous 角丸と ConcentricCard を標準部品にする。",
        "SF Symbols は光学サイズ済みだが独自 SVG はオフセット表。",
      ],
      constraints: ["Hairline が Retina で滲む場合は 1pt ルールを守る。"],
      interactions: ["VoiceOver フォーカス枠と光学オフセットの整合。"],
      detectionNotes: "SwiftLint で circular 検知、UI テストで影トークン。",
      sourceIds: ["apple-hig-layout", "material-3"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Shape ファクトリで同心角丸を強制。",
        "アイコン円形オーバーシュートを dp 表で固定。",
      ],
      constraints: ["Elevation だけで全深度を表現しない。"],
      interactions: ["RTL でオフセット鏡像ルールを文書化。"],
      detectionNotes: "Compose UI Test で R_inner 計算値をアサート。",
      sourceIds: ["material-3", "android-compose-a11y"],
    },
  },
  checklist: [
    "角丸カード内の画像・ボタンの角丸が R_out − padding 付近になっているか。",
    "再生・矢印など非対称アイコンが丸ボタンで偏って見えていないか。",
    "カード影が1層の濃い黒になっていないか。ダークでは輝度差＋ヘアラインか。",
  ],
  relatedThemeIds: ["42", "27", "15", "41", "54"],
  sourceIds: [
    "mdn-border-radius",
    "mdn-box-shadow",
    "optical-sizing-icon-design",
    "apple-hig-layout",
    "material-3",
  ],
  designEngineering: {
    verdict:
      "同心角丸・多層影・オーバーシュート係数は式とトークンで決められる。独自図形の光学重心とタイポ微調整は人が見る。",
    summary:
      "R_inner = max(0, R_outer − padding)、Δx ≈ k·W（再生 k≈0.12）、S_circle ≈ S_square·(1+α)（α∈[0.01,0.03]）、shadow を Σ layer_i で表す。",
    formalizableShare: 0.7,
    definitions: [
      { term: "R_inner", meaning: "内側角丸。max(0, R_outer − padding)。" },
      { term: "Δx_optical", meaning: "非対称グリフの水平光学オフセット。典型 k≈0.08〜0.12 × 幅。" },
      { term: "α_overshoot", meaning: "丸形の寸法拡大率。1%〜3%、小アイコンは最大約11%。" },
      { term: "E_shadow", meaning: "多層影。近接・中間・拡散の不透明度付き和。" },
    ],
    codeExample: {
      language: "typescript",
      title: "光学・同心角丸・影のパラメトリック定義",
      source: `const nestedRadius = (outer: number, padding: number) => Math.max(0, outer - padding);

const opticalShiftX = (width: number, k = 0.12) => Math.round(width * k);

const overshootSize = (square: number, alpha = 0.03) =>
  Math.round(square * (1 + alpha));

const layeredShadow = (ink: string) =>
  [
    \`0 1px 2px color-mix(in oklch, \${ink} 6%, transparent)\`,
    \`0 6px 16px color-mix(in oklch, \${ink} 8%, transparent)\`,
    \`0 16px 32px color-mix(in oklch, \${ink} 6%, transparent)\`,
  ].join(", ");`,
    },
    boundary: {
      computable: [
        "R_inner = max(0, R_outer − padding)",
        "多層 shadow の層数・不透明度上限",
        "オーバーシュート α の許容帯",
        ".continuous 角丸の Lint",
      ],
      tunable: ["再生三角形の k を 0.08 か 0.12 か", "円オーバーシュート 8% か 11% か"],
      humanJudgment: [
        "独自ロゴ・イラストの重心",
        "和文＋アイコンのベースライン",
        "ダークモードでの影 vs 面階段の好み",
      ],
    },
    lanes: {
      "web-desktop": {
        notes: "calc() と elevation CSS 変数で閉じ込める。",
        formula: "R_inner = max(0, calc(var(--r-out) - var(--pad)))",
      },
      "web-mobile": {
        notes: "390px でオフセット後も min 44px ヒット。",
        formula: "H_hit = max(44, H_visual); Δx ≈ 0.12 × W_icon",
      },
      ios: {
        notes: "ConcentricRectangle / .continuous",
        formula: "innerRadius = max(0, outerRadius - padding)",
      },
      android: {
        notes: "dp Shape ファクトリ",
        formula: "innerDp = max(0, outerDp - paddingDp)",
      },
    },
  },
} satisfies CompleteTheme;
