import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "boolean-explosion",
    ja: "Boolean 爆発",
    en: "Boolean Explosion",
    definition:
      "isLarge など真偽 props が増殖し、未検証の組み合わせと矛盾状態を生むアンチパターン。",
    relatedIds: ["prop-explosion", "semantic-variants"],
    themeIds: ["16"],
  },
  {
    id: "semantic-variants",
    ja: "セマンティックバリアント",
    en: "Semantic Variants",
    definition: "色や形ではなく primary / destructive など役割で定義した排他的バリエーション。",
    relatedIds: ["boolean-explosion", "component-api-surface"],
    themeIds: ["16"],
  },
  {
    id: "illegal-states-unrepresentable",
    ja: "不正状態を表現不能にする",
    en: "Make Illegal States Unrepresentable",
    definition: "型や enum で仕様外の組み合わせをコンパイル時に弾く設計原則。",
    relatedIds: ["semantic-variants", "prop-explosion"],
    themeIds: ["16"],
  },
  {
    id: "composition-slots",
    ja: "コンポジション（スロット）",
    en: "Composition / Slots",
    definition: "巨大な単一 props ではなく Header・Body など小部品を組み合わせて拡張する設計。",
    relatedIds: ["component-api-surface", "escape-hatch"],
    themeIds: ["16"],
  },
  {
    id: "escape-hatch",
    ja: "エスケープハッチ",
    en: "Escape Hatch",
    definition:
      "customStyle など制約を迂回できる逃げ道。乱用すると一貫性が崩れるため厳格に管理する。",
    relatedIds: ["composition-slots", "semantic-variants"],
    themeIds: ["16"],
  },
  {
    id: "component-api-surface",
    ja: "コンポーネント API 境界",
    en: "Component API Surface",
    definition: "利用側に公開する props と内部実装の境界。Figma Variant と1対1で揃える。",
    relatedIds: ["semantic-variants", "composition-slots"],
    themeIds: ["16"],
  },
  {
    id: "prop-explosion",
    ja: "Prop 爆発",
    en: "Prop Explosion",
    definition: "オプション追加の累積で誰も全容を把握できない API になり、一貫性が壊れる状態。",
    relatedIds: ["boolean-explosion", "illegal-states-unrepresentable"],
    themeIds: ["16"],
  },
];
