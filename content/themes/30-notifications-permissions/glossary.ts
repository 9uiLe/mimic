import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "contextual-permission-request",
    ja: "文脈型権限リクエスト",
    en: "Contextual Permission Request",
    definition: "起動直後ではなく、機能の恩恵が見える操作の直前にだけ権限を求める設計。",
    relatedIds: ["permission-pre-prompt", "psychological-reactance"],
    themeIds: ["30"],
  },
  {
    id: "permission-pre-prompt",
    ja: "プレプロンプト",
    en: "Permission Pre-prompt",
    definition: "OS の権限ダイアログの前に、アプリ独自UIで目的と頻度を説明し合意を取る画面。",
    relatedIds: ["contextual-permission-request", "settings-deep-link-recovery"],
    themeIds: ["30"],
  },
  {
    id: "interruption-hierarchy",
    ja: "割り込みレベル設計",
    en: "Interruption Hierarchy",
    definition: "プッシュ、バッジ、トースト、通知センターなど重要度に応じた割り込みの使い分け。",
    relatedIds: ["notification-fatigue"],
    themeIds: ["30"],
  },
  {
    id: "notification-fatigue",
    ja: "通知疲労",
    en: "Notification Fatigue",
    definition: "価値の薄い通知が続き、ユーザーが通知をオフにするかアプリを削除する現象。",
    relatedIds: ["interruption-hierarchy"],
    themeIds: ["30"],
  },
  {
    id: "provisional-notifications",
    ja: "仮承認通知",
    en: "Provisional Notifications",
    definition:
      "iOS の .provisional 権限で、最初は通知センターへ静かに届け本許可へ段階する仕組み。",
    relatedIds: ["permission-pre-prompt"],
    themeIds: ["30"],
  },
  {
    id: "settings-deep-link-recovery",
    ja: "拒否後の再許可導線",
    en: "Settings Deep-link Recovery",
    definition: "OS で拒否済みのとき、理由説明と設定アプリへの導線で権限回復を助ける設計。",
    relatedIds: ["permission-pre-prompt"],
    themeIds: ["30"],
  },
  {
    id: "psychological-reactance",
    ja: "心理的リアクタンス",
    en: "Psychological Reactance",
    definition: "自由を制限されたと感じると、内容を読む前に反射的に拒否する心理反応。",
    relatedIds: ["contextual-permission-request"],
    themeIds: ["30"],
  },
];
