export const terms = [
  {
    id: "data-ink-ratio",
    ja: "データインク比",
    en: "Data-Ink Ratio",
    definition:
      "グラフ上の画素のうち実データの表現に使われる割合を高め、装飾的な枠線・3D・網掛け（Chartjunk）を削る Edward Tufte の原則。",
    relatedIds: ["direct-labeling", "visual-encoding"],
    themeIds: ["28"],
  },
  {
    id: "visual-encoding",
    ja: "視覚的エンコーディング",
    en: "Visual Encoding",
    definition:
      "Cleveland & McGill の序列に基づき、人間が正確に比較できるのは共通軸上の位置と長さで、角度や面積は劣るというチャート選定の根拠。",
    relatedIds: ["zero-baseline", "data-ink-ratio"],
    themeIds: ["28"],
  },
  {
    id: "zero-baseline",
    ja: "ゼロベースライン原則",
    en: "Zero Baseline",
    definition:
      "棒グラフのように長さで量を表すチャートは Y 軸を 0 から始めないと比率が歪み、差分が誇張されて誤認を生むという鉄則。",
    relatedIds: ["visual-encoding", "data-ink-ratio"],
    themeIds: ["28"],
  },
  {
    id: "small-multiples",
    ja: "スモールマルチプル",
    en: "Small Multiples",
    definition:
      "多数の系列を1枚に重ねてスパゲッティ化する代わりに、同じ軸尺度の小さなグラフを並べて比較しやすくする可視化手法。",
    relatedIds: ["visual-encoding", "direct-labeling"],
    themeIds: ["28"],
  },
  {
    id: "direct-labeling",
    ja: "ダイレクトラベリング",
    en: "Direct Labeling",
    definition:
      "凡例とグラフの視線往復を減らすため、棒や線のすぐ近くにラベルと数値を直接置くラベル配置の手法。",
    relatedIds: ["data-ink-ratio", "preattentive-processing"],
    themeIds: ["28"],
  },
];
