import type { PlatformId } from "../schema/ids";

export const platforms: Record<
  PlatformId,
  {
    id: PlatformId;
    title: string;
  }
> = {
  "web-desktop": {
    id: "web-desktop",
    title: "Web PC",
  },
  "web-mobile": {
    id: "web-mobile",
    title: "Web モバイル",
  },
  ios: {
    id: "ios",
    title: "iOS",
  },
  android: {
    id: "android",
    title: "Android",
  },
};
