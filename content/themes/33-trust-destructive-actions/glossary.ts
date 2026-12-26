import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "destructive-action",
    ja: "破壊的操作",
    en: "Destructive Action",
    definition:
      "削除、退会、初期化など、データや状態を失わせる操作。プラットフォームでは危険色や destructive ロールで区別する。",
    relatedIds: ["proportional-friction", "undo-reversibility"],
    themeIds: ["33"],
  },
  {
    id: "undo-reversibility",
    ja: "取り消しとやり直し可能性",
    en: "Undo & Reversibility",
    definition:
      "実行直後に操作を元へ戻せる性質。元に戻せる操作では確認の代わりに Undo で安全を確保する。",
    relatedIds: ["destructive-action", "confirmation-fatigue"],
    themeIds: ["33"],
  },
  {
    id: "confirmation-fatigue",
    ja: "確認疲れ",
    en: "Confirmation Fatigue",
    definition:
      "確認が多すぎると内容を読まず承認するようになる現象。軽い確認の乱用が重大な確認の効果を下げる。",
    relatedIds: ["proportional-friction", "trust-calibration"],
    themeIds: ["33"],
  },
  {
    id: "proportional-friction",
    ja: "比例した摩擦",
    en: "Proportional Friction",
    definition:
      "操作の重大さに応じて確認や追加入力の手間を調整する設計。軽い操作は軽く、重い操作は慎重にする。",
    relatedIds: ["destructive-action", "confirmation-fatigue"],
    themeIds: ["33"],
  },
  {
    id: "permission-priming",
    ja: "権限の事前説明",
    en: "Permission Priming",
    definition:
      "OS の権限ダイアログの前に、なぜその権限が必要で何に使うかを自分の画面で説明する手法。",
    relatedIds: ["privacy-by-design", "trust-calibration"],
    themeIds: ["33"],
  },
  {
    id: "privacy-by-design",
    ja: "プライバシー・バイ・デザイン",
    en: "Privacy by Design",
    definition:
      "設計の最初から必要最小限のデータだけを集め、用途を明示する考え方。説明と実際の挙動を一致させる。",
    relatedIds: ["permission-priming", "trust-calibration"],
    themeIds: ["33"],
  },
  {
    id: "trust-calibration",
    ja: "信頼のキャリブレーション",
    en: "Trust Calibration",
    definition:
      "利用者の信頼を、システムの実際の能力や安全性に合わせること。過信も不信も誤判断につながる。",
    relatedIds: ["privacy-by-design", "confirmation-fatigue"],
    themeIds: ["33", "35"],
  },
];
