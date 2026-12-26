import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "single-active-modal",
    themeId: "11",
    title: "同時に開けるモーダル / シートは1つまで（多重ネストを禁止）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Router 状態型（activeModal?: Route）", "Playwright 層カウント"],
      "web-mobile": ["Router 状態型", "UI テスト"],
      ios: ["sheet 同時 present の UI テスト", "SwiftUI Lint"],
      android: ["Dialog ルート重複の Navigation Lint"],
    },
    rationale:
      "Optional な単一 Modal 状態にすればコンパイル時に防げる。どの画面を Modal にするかは設計判断。",
    sourceIds: ["material-3-navigation", "nng-heuristics", "apple-hig-navigation"],
  },
];
