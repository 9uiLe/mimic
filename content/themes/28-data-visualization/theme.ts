import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "28",
  slug: "28-data-visualization",
  status: "complete",
  category: "ia-flow",
  title: { ja: "データ可視化とダッシュボード設計", en: "Data Visualization" },
  summary:
    "グラフを飾りではなく、軸・比較・カテゴリ数を設計して 3 秒で誤解なく意思決定させるチャート選定とダッシュボード設計を学びます。",
  tldr: {
    lead: "データ可視化は『全部描く』のではなく『比較したい1点だけ浮き立たせる』",
    body: "棒グラフは原則 0 起点にし、多すぎるカテゴリの円グラフは水平棒へ置き換える。色は装飾ではなく注目させたい 1 系列にだけ使う。",
  },
  sharedPrinciples: [
    "棒グラフのように長さで量比較するときは Y 軸を 0 から始める。",
    "円グラフは 3〜4 カテゴリを超えたら上位＋その他の棒グラフへ畳む。",
    "凡例の往復を減らし、ダイレクトラベルで結論を近くに置く。",
    "グラフ見出しはデータ名ではなく、判断に必要な 1 文の結論を書く。",
  ],
  termIds: [
    "data-ink-ratio",
    "visual-encoding",
    "zero-baseline",
    "small-multiples",
    "direct-labeling",
    "preattentive-processing",
  ],
  demos: [
    {
      id: "chart-viz",
      title: "具体例：Y軸切り取りと円グラフ過多の Before / After",
      caption:
        "棒グラフの軸と円グラフ／水平棒をタブで切り替え、Before / After で誤認の起きやすさを比較できます。",
      file: "demos/ChartDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ダッシュボードにカラフルな円グラフや切り取った棒グラフを詰め込むと、読み手は凡例照合に疲れ、結論が伝わらず誤った意思決定を招きます。",
    cognitiveOrStructural:
      "Cleveland & McGill の実験通り、人間は角度や面積より共通軸上の長さで正確に比較できます。切り取った軸は同じ差分でも棒の比率を誇張します。",
    whyItSolves:
      "装飾と下位カテゴリを削り、0 起点と 1 点強調に絞ると、ワーキングメモリを解読ではなく判断に使えます。",
    practicalPrinciples:
      "比較したい 1 点だけアクセント色にし、スマホでは 1 画面 1 メッセージを徹底します。スモールマルチプルで系列を重ねすぎない。",
  },
  engineering: {
    conclusion:
      "0 起点違反・系列数過多・色覚コントラストは機械検知できるが、何を強調すべきかは自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "棒グラフの非ゼロ起点（Truncated Axis）",
        detect: "possible",
        autofix: "possible",
        tools: ["チャートラッパー API", "単体テスト"],
        notes: "yMin 指定を型で禁止し 0 固定にできる。",
      },
      {
        target: "カテゴリ過多（5 項目超の色分け）",
        detect: "possible",
        autofix: "partial",
        tools: ["foldTail ヘルパー", "系列数 Lint"],
        notes: "上位 N＋その他は自動畳みが可能。意味的除外は人の判断。",
      },
      {
        target: "色覚多様性（赤緑のみでの区別）",
        detect: "possible",
        autofix: "impossible",
        tools: ["パレットコントラストチェック", "axe-core"],
        notes: "輝度差は測れる。最適パレットは文脈依存。",
      },
      {
        target: "最適なチャート種別・強調対象",
        detect: "impossible",
        autofix: "impossible",
        tools: ["プロダクト・分析要件のレビュー"],
        notes: "絶対数か変化率かはビジネス文脈で決まる。",
      },
    ],
    rootCauses: [
      "集約粒度の意味的妥当性：小さな割合でも重要な系列は「その他」に含めない。",
      "例外ドメイン：株価や体温は 0 起点の折れ線では変動が潰れる。",
      "外れ値・欠損の背景：急落の意味はデータ文脈なしには自動修正できない。",
    ],
    realisticApproach:
      "チャートコンポーネントで 0 起点と色数上限を強制し、分析者はどの 1 点を focal にするかだけを選ぶ。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["D3 / Vega / Chart.js ラッパー", "Playwright", "axe-core"],
      impossibleReason: "広いダッシュボードで何を主 KPI にするかは DOM だけでは決まらない。",
      guardrails: [
        "棒グラフの scale domain は [0, max] をデフォルトにする。",
        "hover で数値を足すのはよいが、初期表示だけで結論が読めること。",
      ],
      codeExample: {
        language: "typescript",
        title: "y 軸下限を型で封じるチャート API",
        source: `type BarChartProps = {
  data: { label: string; value: number; emphasized?: boolean }[];
  /** 棒は常に 0 起点。差分だけ見せるときは別コンポーネントを使う */
};

export function BarChart({ data }: BarChartProps) {
  const yMax = Math.max(...data.map((d) => d.value));
  return buildSvg({ domainMin: 0, domainMax: yMax, data });
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "Lighthouse", "静的系列数検査"],
      impossibleReason: "狭い幅で凡例を横に並べるか縦に落とすかは優先系列の判断。",
      guardrails: [
        "360px 幅で凡例とグラフの往復なしに最大値が読めること。",
        "タップ領域 44px 以上の凡例リンクを避け、ラベルを棒に近づける。",
      ],
      codeExample: {
        language: "css",
        title: "モバイルで水平棒を読みやすくする",
        source: `[data-slot="bar-row"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--space-8);
  align-items: center;
}
[data-slot="bar-fill"] {
  grid-column: 1 / -1;
  height: 10px;
  border-radius: 999px;
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Swift Charts", "XCUITest", "Accessibility Audit"],
      impossibleReason: "Dynamic Type でラベルが折り返したあと何を残すかは画面目的による。",
      guardrails: [
        "Chart の yScale を 0... で固定し、強調系列だけ foregroundStyle を変える。",
        "VoiceOver で系列の順序が視覚の重要度と一致すること。",
      ],
      codeExample: {
        language: "swift",
        title: "Swift Charts で 0 起点と foldTail",
        source: `import Charts

struct RankedBarPoint: Identifiable {
  let id: String
  let label: String
  let value: Double
  let isEmphasized: Bool
}

func foldTail(_ items: [(String, Double)]) -> [RankedBarPoint] { /* 上位3 + その他 */ }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose Canvas", "MPAndroidChart ラッパー", "Compose UI Test"],
      impossibleReason: "Material のカラーロールだけではどの系列を focal にするかは決まらない。",
      guardrails: [
        "棒の Rect は常にベースライン 0 から描画する。",
        "3 系列を超える色分けはパレットではなく「その他」集約で解決する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose で 0 起点の棒長を計算",
        source: `@Composable
fun HonestBars(rows: List<BarRow>, max: Float = rows.maxOf { it.value }) {
  rows.forEach { row ->
  val fraction = if (max == 0f) 0f else row.value / max
  /* width = fraction * trackWidth, always from start = 0 */
  }
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "広い画面でも 1 ダッシュボード 1 メッセージ。グリッドの密度でチャートを飾らない。",
        "マウス hover は補助。軸とラベルだけで結論が読めること。",
      ],
      constraints: [
        "二重 Y 軸は誤解を招きやすい。使うなら系列を分けたスモールマルチプルを検討。",
        "印刷・PDF 出力でも色だけに依存しない。",
      ],
      interactions: [
        "ツールチップは数値の確認用。初期表示に結論を書かない設計は避ける。",
        "キーボードで凡例項目にフォーカスできる場合はフォーカスリングを消さない。",
      ],
      detectionNotes: "Playwright で棒高さと軸ラベルの比率、系列色数を計測する。",
      sourceIds: ["tufte-visual-display", "cleveland-mcgill-graph-perception", "nng-pie-charts"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "縦スクロール 1 画面に 1 チャート 1 結論。",
        "凡例はグラフの下に積み、横スクロール凡例は最終手段。",
      ],
      constraints: [
        "ブラウザ UI でチャート高さが変わる。重要ラベルが切れないこと。",
        "hover が無いのでタップで開く詳細は二次情報に留める。",
      ],
      interactions: [
        "スワイプで期間を変えるときは軸尺度を固定し比較可能に保つ。",
        "ピンチズームで軸が切り取られないようガードする。",
      ],
      detectionNotes: "390px Playwright で 3 秒以内に最大カテゴリが読めるかを確認する。",
      sourceIds: ["nng-pie-charts", "tufte-visual-display", "nng-visual-hierarchy"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "Swift Charts と SF Symbols で系列数を抑え、直接ラベルを優先。",
        "ダークモードでもアクセント 1 系列のコントラストを保つ。",
      ],
      constraints: [
        "横画面の iPhone で凡例が圧迫されないよう動的タイプを考慮。",
        "Watch や Widget は別物。本体画面の軸設計を単純に移植しない。",
      ],
      interactions: [
        "VoiceOver で棒の値と変化を先に読み上げる。",
        "ドラッグで詳細を出す場合は reduced motion を尊重。",
      ],
      detectionNotes: "Accessibility Audit と Charts スナップショットで軸と色数を検査。",
      sourceIds: ["tufte-visual-display", "apple-hig-layout", "cleveland-mcgill-graph-perception"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material カラーの primary だけを強調系列に使い、残りは surface 系で抑える。",
        "横画面・折りたたみ幅でも 0 起点を崩さない。",
      ],
      constraints: [
        "フォントスケール拡大でラベルが棒と重なる場合は縦積みに切り替える。",
        "Dynamic Color で系列色が識別不能にならないこと。",
      ],
      interactions: [
        "TalkBack でグラフの要約を最初に読む contentDescription を用意。",
        "長押しツールチップは補助。結論はタイトルに書く。",
      ],
      detectionNotes: "Compose UI Test と Accessibility Scanner でラベル欠落を検出。",
      sourceIds: ["material-3", "nng-pie-charts", "cleveland-mcgill-graph-perception"],
    },
  },
  checklist: [
    "棒グラフの軸が 0 から始まっているか。差分だけ見せるなら折れ線や差分表示に切り替えたか。",
    "色が 4 色以上に散らかっていないか。注目 1 系列だけアクセントにしているか。",
    "スマホ幅で凡例往復なしに、何が最大か・増えたかが 3 秒で読めるか。",
  ],
  relatedThemeIds: ["01", "05", "24", "27"],
  sourceIds: [
    "tufte-visual-display",
    "nng-pie-charts",
    "cleveland-mcgill-graph-perception",
    "nng-visual-hierarchy",
  ],
} satisfies CompleteTheme;
