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
