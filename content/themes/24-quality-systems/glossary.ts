import type { GlossaryTerm } from "../../../schema/glossary";

export const terms = [
  {
    id: "design-governance",
    ja: "デザインガバナンス",
    en: "Design Governance",
    definition: "一貫性と品質を保つためのルール・工程・自動チェックの運用体系。",
    relatedIds: ["defense-in-depth", "visual-regression"],
    themeIds: ["24"],
  },
  {
    id: "defense-in-depth",
    ja: "多層防御",
    en: "Defense in Depth",
    definition: "単一チェックに頼らず型・Lint・回帰・批評・監視を重ねて欠陥のすり抜けを防ぐ思想。",
    relatedIds: ["design-governance"],
    themeIds: ["24"],
  },
  {
    id: "visual-regression",
    ja: "ビジュアルリグレッション",
    en: "Visual Regression Testing",
    definition: "描画結果をスナップショット比較し、意図しない崩れを CI で検知する手法。",
    relatedIds: ["design-governance"],
    themeIds: ["24"],
  },
  {
    id: "design-debt",
    ja: "デザイン負債",
    en: "Design Debt",
    definition: "不統一な部品や場当たり文言が蓄積し UX と開発速度を蝕む状態。",
    relatedIds: ["design-governance"],
    themeIds: ["24"],
  },
  {
    id: "ai-slop-ui",
    ja: "AIスロップUI",
    en: "AI Slop in UI",
    definition: "文脈を無視した均質で過剰装飾の UI。見た目は整うが目的と階層が曖昧。",
    relatedIds: ["design-governance"],
    themeIds: ["24"],
  },
] satisfies GlossaryTerm[];
