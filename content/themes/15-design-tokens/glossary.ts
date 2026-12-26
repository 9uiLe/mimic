import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "design-tokens",
    ja: "デザイントークン",
    en: "Design Tokens",
    definition: "色・タイポ・余白などのデザイン決定に名前を付け、設計とコードで共有する SSOT。",
    relatedIds: ["primitive-tokens", "semantic-tokens"],
    themeIds: ["15"],
  },
  {
    id: "primitive-tokens",
    ja: "プリミティブトークン",
    en: "Primitive Tokens",
    definition:
      "値そのものに付けた名前（例: blue-500）。UI から直接参照せず Semantic 層経由とする。",
    relatedIds: ["semantic-tokens", "token-aliasing"],
    themeIds: ["15"],
  },
  {
    id: "semantic-tokens",
    ja: "セマンティックトークン",
    en: "Semantic Tokens",
    definition: "役割（text.primary など）で命名したトークン。コンポーネントが直接参照する層。",
    relatedIds: ["design-tokens", "theme-switching"],
    themeIds: ["15"],
  },
  {
    id: "token-aliasing",
    ja: "トークンエイリアシング",
    en: "Token Aliasing",
    definition:
      "Semantic が色コードではなく Primitive への参照を持つ構造。変更の波及を制御できる。",
    relatedIds: ["primitive-tokens", "semantic-tokens"],
    themeIds: ["15"],
  },
  {
    id: "theme-switching",
    ja: "テーマスイッチング",
    en: "Theme Switching",
    definition:
      "ライト/ダークやブランド差を Semantic のマッピング差し替えだけで全画面に伝播させる仕組み。",
    relatedIds: ["semantic-tokens", "dtcg-format"],
    themeIds: ["15"],
  },
  {
    id: "dtcg-format",
    ja: "DTCG フォーマット",
    en: "DTCG Token Format",
    definition:
      "W3C Design Tokens Community Group が定める JSON 形式。ツール連携の共通フォーマット。",
    relatedIds: ["design-tokens", "token-aliasing"],
    themeIds: ["15"],
  },
  {
    id: "component-tokens",
    ja: "コンポーネントトークン",
    en: "Component Tokens",
    definition:
      "特定部品に閉じたトークン層。大規模 DS でのみ導入し、初期は Primitive+Semantic で足りる。",
    relatedIds: ["semantic-tokens", "design-tokens"],
    themeIds: ["15"],
  },
];
