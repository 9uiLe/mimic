export const rules = [
  {
    id: "bar-chart-y-axis-zero",
    themeId: "28",
    title: "量を長さで表す棒グラフの Y 軸下限は 0 に固定する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    threshold: {
      "web-desktop": "縦棒・積み上げ棒の domainMin は 0。差分だけ見せるときは別チャート種別へ",
      "web-mobile": "スマホ幅でも軸切り取りで比率が誇張されないよう 0 固定",
      ios: "Swift Charts の yScale domain は 0 から。例外は折れ線のドメイン知識で文書化",
      android: "Compose / MPAndroidChart でも棒の基準は 0",
    },
    tools: {
      "web-desktop": ["チャートラッパーの型制約", "単体テストで yMin 未指定を拒否"],
      "web-mobile": ["Playwright 軸ラベルと棒高さの比率検査"],
      ios: ["SwiftLint カスタムルール", "スナップショットテスト"],
      android: ["Compose UI Test", "Lint で非ゼロ起点を警告"],
    },
    rationale:
      "軸の下限はデータから機械的に検証できる。株価や体温のような例外はチャート種別と注釈で人が判断する。",
    sourceIds: ["tufte-visual-display", "nng-pie-charts"],
  },
  {
    id: "chart-category-fold-tail",
    themeId: "28",
    title: "円グラフのカテゴリは上位3〜4件＋その他に畳み、色数に上限を設ける",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["系列数の静的解析", "foldTail ヘルパーの強制適用"],
      "web-mobile": ["390px で凡例行数と色数をカウント"],
      ios: ["Charts の series 数テスト"],
      android: ["データ変換層のユニットテスト"],
    },
    rationale:
      "スライス数と色数は数えられる。どのカテゴリを「その他」に含めるかは意味的妥当性の判断が要る。",
    sourceIds: ["nng-pie-charts", "cleveland-mcgill-graph-perception"],
  },
];
