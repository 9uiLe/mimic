import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "spacing-scale",
    ja: "スペーシングスケール",
    en: "Spacing Scale",
    definition: "4 / 8 / 16 / 24 / 32px のような段階名で余白を指定する体系。",
    relatedIds: ["eight-point-grid", "coupling-level"],
    themeIds: ["03"],
  },
  {
    id: "eight-point-grid",
    ja: "8ポイントグリッド",
    en: "8-Point Grid",
    definition: "余白とサイズを8の倍数（補助的に4）で揃える設計ルール。",
    relatedIds: ["spacing-scale", "layout-grid"],
    themeIds: ["03"],
  },
  {
    id: "layout-grid",
    ja: "レイアウトグリッド",
    en: "Layout Grid",
    definition: "カラム・ガター・マージンで配置の基準線を画面全体に揃える仕組み。",
    relatedIds: ["eight-point-grid"],
    themeIds: ["03"],
  },
  {
    id: "white-space",
    ja: "ホワイトスペース",
    en: "White Space",
    definition: "何も置かれていない領域。読みやすさとリズムを支える積極的な設計要素。",
    relatedIds: ["spacing-scale"],
    themeIds: ["03"],
  },
  {
    id: "law-of-common-region",
    ja: "共通領域の法則",
    en: "Law of Common Region",
    definition: "同じ枠や背景内の要素を1つのグループとして知覚するゲシュタルトの法則。",
    relatedIds: ["proximity"],
    themeIds: ["03"],
  },
  {
    id: "padding-margin",
    ja: "パディングとマージン",
    en: "Padding / Margin",
    definition: "要素の内側余白（padding）と外側余白（margin / gap）の役割の違い。",
    relatedIds: ["spacing-scale"],
    themeIds: ["03"],
  },
];
