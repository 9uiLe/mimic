import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "tab-no-weight-shift",
    themeId: "70",
    title: "タブ選択で隣タブの left が動かない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "possible",
    tools: { "web-desktop": ["Playwright"], "web-mobile": ["Playwright"] },
    rationale: "太字化による数 px のガタつきは切替の落ち着きを壊す。",
    sourceIds: ["wai-aria-tabs"],
  },
  {
    id: "accordion-min-row-44",
    themeId: "70",
    title: "アコーディオン見出し行は 44px 以上",
    platforms: ["web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    tools: { "web-mobile": ["bounds"], ios: ["Inspector"], android: ["UI Test"] },
    rationale: "小さなシェブロンだけでは押し損ねる。",
    sourceIds: ["wcag-target-size-minimum"],
  },
];
