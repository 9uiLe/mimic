import type { PlatformId } from "../schema/ids.ts";

export const platforms: Record<
  PlatformId,
  { id: PlatformId; titleJa: string; titleEn: string; summary: string }
> = {
  "web-desktop": {
    id: "web-desktop",
    titleJa: "Web（PC）",
    titleEn: "Web Desktop",
    summary:
      "マウスとキーボード、広いビューポート、hover、URL と戻るボタンを前提にしたブラウザ体験。",
  },
  "web-mobile": {
    id: "web-mobile",
    titleJa: "Web（モバイル）",
    titleEn: "Web Mobile",
    summary:
      "タッチ、狭いビューポート、ブラウザ UI、hover 不可、通信と性能制約を前提にしたモバイルブラウザ体験。",
  },
  ios: {
    id: "ios",
    titleJa: "iOS",
    titleEn: "iOS / SwiftUI / UIKit",
    summary:
      "Apple Human Interface Guidelines、Dynamic Type、VoiceOver、セーフエリア、エッジスワイプ。",
  },
  android: {
    id: "android",
    titleJa: "Android",
    titleEn: "Android / Jetpack Compose / Material 3",
    summary:
      "Material Design 3、システムバックと Predictive Back、TalkBack、フォントスケール、Compose。",
  },
};

export const phases = [
  { id: 1, title: "視覚の基礎" },
  { id: 2, title: "操作性とインタラクション" },
  { id: 3, title: "情報設計とユーザーフロー" },
  { id: 4, title: "デザインシステムと実装連携" },
  { id: 5, title: "検証と意思決定" },
  { id: 6, title: "シニア視点" },
  { id: 7, title: "実践・表現の深化" },
  { id: 8, title: "ビジネス・心理・AI時代のUX" },
  { id: 9, title: "レイアウト構造とカラーシステムの深化" },
] as const;
