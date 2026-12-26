import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "error-recovery",
    ja: "エラー回復",
    en: "Error Recovery",
    definition: "失敗後に原因を特定し、入力を失わず正常状態へ戻れる設計品質。",
    relatedIds: ["inline-validation", "error-prevention"],
    themeIds: ["13"],
  },
  {
    id: "inline-validation",
    ja: "インラインバリデーション",
    en: "Inline Validation",
    definition: "送信を待たず、フィールド直下に検証結果を示す手法。",
    relatedIds: ["reward-early-punish-late", "persistent-label"],
    themeIds: ["13"],
  },
  {
    id: "persistent-label",
    ja: "パーシステントラベル",
    en: "Persistent Label",
    definition: "入力開始後も消えないフィールド名。プレースホルダー単独のラベル代用は避ける。",
    relatedIds: ["inline-validation", "error-prevention"],
    themeIds: ["13"],
  },
  {
    id: "reward-early-punish-late",
    ja: "リワードアーリー・パニッシュレイト",
    en: "Reward Early, Punish Late",
    definition:
      "エラー表示は blur 後まで待ち、正常化した瞬間の解除は即座に行う検証タイミング原則。",
    relatedIds: ["inline-validation", "error-recovery"],
    themeIds: ["13"],
  },
  {
    id: "forgiving-format",
    ja: "フォーギビングフォーマット",
    en: "Forgiving Format",
    definition:
      "ハイフンや全角などの表記ゆれをアプリ側で正規化し、無意味なエラーで弾かない入力処理。",
    relatedIds: ["error-prevention", "inline-validation"],
    themeIds: ["13"],
  },
  {
    id: "error-prevention",
    ja: "エラー予防",
    en: "Error Prevention",
    definition:
      "適切なキーボード種別やオートフィル指定で、そもそも誤入力が起きにくい環境を作ること。",
    relatedIds: ["poka-yoke", "persistent-label"],
    themeIds: ["13"],
  },
  {
    id: "poka-yoke",
    ja: "ポカヨケ",
    en: "Poka-yoke",
    definition: "構造や UI でミスそのものを起こしにくくするエラー予防の考え方。",
    relatedIds: ["error-prevention", "error-recovery"],
    themeIds: ["13"],
  },
];
