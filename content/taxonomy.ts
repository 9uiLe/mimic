import type { PlatformId } from "../schema/ids";

export const platforms: Record<
  PlatformId,
  {
    id: PlatformId;
    title: string;
    shortTitle: string;
    summary: string;
    href: string;
  }
> = {
  "web-desktop": {
    id: "web-desktop",
    title: "Web PC",
    shortTitle: "Web PC",
    summary:
      "マウスとキーボード、hover、広いビューポート、URL と戻るボタンを前提にしたデスクトップ Web。",
    href: "/platforms/web-desktop/",
  },
  "web-mobile": {
    id: "web-mobile",
    title: "Web モバイル",
    shortTitle: "Web Mobile",
    summary:
      "タッチ、狭いビューポート、ブラウザ UI、hover 不可、通信と性能制約を前提にしたモバイル Web。",
    href: "/platforms/web-mobile/",
  },
  ios: {
    id: "ios",
    title: "iOS",
    shortTitle: "iOS",
    summary:
      "Apple Human Interface Guidelines、Dynamic Type、VoiceOver、セーフエリア、エッジスワイプ、SwiftUI / UIKit。",
    href: "/platforms/ios/",
  },
  android: {
    id: "android",
    title: "Android",
    shortTitle: "Android",
    summary:
      "Material Design 3、システムバックと Predictive Back、TalkBack、フォントスケール、Jetpack Compose。",
    href: "/platforms/android/",
  },
};

export const platformOrder: PlatformId[] = ["web-desktop", "web-mobile", "ios", "android"];
