import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "tab-bar-count-3-5",
    themeId: "49",
    title: "ボトムタブは3〜5個・全タブにテキストラベル必須",
    platforms: ["web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-mobile": ["TabItem 配列 lint"],
      ios: ["DSTabItem title 非オプショナル"],
      android: ["NavigationBar 項目テスト"],
    },
    rationale: "6タブ以上は1タブ幅が64pt未満になり誤タップする。アイコンのみは推測コストが高い。",
    sourceIds: ["material-3-navigation-bar", "apple-hig-layout"],
  },
  {
    id: "app-bar-trailing-max-two",
    themeId: "49",
    title: "App Bar 右上アクションは最大2個（超過はオーバーフローへ）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["Toolbar ラッパー"],
      "web-mobile": ["Toolbar ラッパー"],
      ios: ["DSToolbarActions"],
      android: ["TopAppBar actions 集約"],
    },
    rationale: "3個以上はタイトルが圧迫され主操作がぼやける。",
    sourceIds: ["material-3-navigation-bar", "apple-hig-layout"],
  },
];
