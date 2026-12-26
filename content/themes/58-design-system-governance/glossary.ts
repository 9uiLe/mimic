import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "ds-governance-model",
    ja: "ガバナンスモデル",
    en: "Design system governance model",
    definition:
      "Centralized / Federated / Hybrid など、デザインシステムの意思決定と貢献の体制設計。",
    relatedIds: ["escape-hatch-promotion", "adoption-rate-coverage"],
    themeIds: ["58"],
  },
  {
    id: "escape-hatch-promotion",
    ja: "エスケープハッチと昇格",
    en: "Escape hatch and promotion",
    definition:
      "標準に収まらない UI をローカル例外として許容し、再利用が増えたらシステムへ正式昇格させる正規ルート。",
    relatedIds: ["shadow-fork-drift"],
    themeIds: ["58"],
  },
  {
    id: "shadow-fork-drift",
    ja: "シャドーフォークとドリフト",
    en: "Shadow fork and design drift",
    definition: "標準コンポーネントのコピー改変が増殖し、トークン更新や修正が届かなくなる現象。",
    relatedIds: ["deprecation-sunset-lifecycle"],
    themeIds: ["58"],
  },
  {
    id: "deprecation-sunset-lifecycle",
    ja: "Deprecation と Sunset",
    en: "Deprecation and sunset lifecycle",
    definition:
      "非推奨警告 → Codemod → 利用ゼロ計測 → 廃止と段階を踏む API / コンポーネントのライフサイクル。",
    relatedIds: ["adoption-rate-coverage"],
    themeIds: ["58"],
  },
  {
    id: "adoption-rate-coverage",
    ja: "アダプション率（採用率）",
    en: "Adoption rate / token coverage",
    definition: "画面やモジュールのうち、デザインシステム部品・トークンで組まれている割合。",
    relatedIds: ["ds-governance-model"],
    themeIds: ["58"],
  },
  {
    id: "codemod-migration-blast",
    ja: "Codemod と破壊半径",
    en: "Codemod and breaking-change blast radius",
    definition: "AST 一括変換で移行コストを下げる手法と、残存参照比率で表す破壊的変更の影響範囲。",
    relatedIds: ["deprecation-sunset-lifecycle"],
    themeIds: ["58"],
  },
];
