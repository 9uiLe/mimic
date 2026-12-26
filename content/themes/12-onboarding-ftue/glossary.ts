import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "ftue",
    ja: "初回体験",
    en: "First-Time User Experience",
    definition: "インストール直後から初回コア体験完了までの一連の体験。継続率に直結する。",
    relatedIds: ["time-to-value", "aha-moment"],
    themeIds: ["12"],
  },
  {
    id: "time-to-value",
    ja: "価値到達時間",
    en: "Time to Value",
    definition:
      "初回起動からプロダクトの便益を実感するまでの時間・ステップ数。短いほど離脱が減る。",
    relatedIds: ["ftue", "aha-moment"],
    themeIds: ["12"],
  },
  {
    id: "aha-moment",
    ja: "アハ体験",
    en: "Aha Moment",
    definition:
      "「このアプリで課題が解ける」と腹落ちする瞬間。オンボーディングはここから逆算する。",
    relatedIds: ["time-to-value", "progressive-onboarding"],
    themeIds: ["12"],
  },
  {
    id: "registration-wall",
    ja: "ログイン壁",
    en: "Registration Wall",
    definition:
      "コア体験前にアカウント作成を強制するゲート。理由のない壁は初回離脱の主要因になる。",
    relatedIds: ["lazy-registration", "ftue"],
    themeIds: ["12"],
  },
  {
    id: "pre-permission",
    ja: "プリパーミッション",
    en: "Pre-permission Prompt",
    definition: "OS 権限ダイアログの前に、アプリ側 UI で目的を説明し同意を得る手法。",
    relatedIds: ["progressive-onboarding", "ftue"],
    themeIds: ["12"],
  },
  {
    id: "progressive-onboarding",
    ja: "プログレッシブ・オンボーディング",
    en: "Progressive Onboarding",
    definition:
      "全機能を一度に説明せず、該当機能に触れたタイミングで少しずつガイドする段階的導入。",
    relatedIds: ["aha-moment", "pre-permission"],
    themeIds: ["12"],
  },
  {
    id: "lazy-registration",
    ja: "遅延登録",
    en: "Lazy Registration",
    definition: "価値を体験した後に、アカウント作成や同期の必要性が生まれてから登録を促す設計。",
    relatedIds: ["registration-wall", "time-to-value"],
    themeIds: ["12"],
  },
];
