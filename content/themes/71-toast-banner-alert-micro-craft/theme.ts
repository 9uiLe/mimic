import type { CompleteTheme } from "../../../schema/theme";

const TOAST_CRAFT_TS = `export function durationMs(charCount: number, hasAction = false): number {
  const raw = 2500 + charCount * 80;
  const clamped = Math.min(10000, Math.max(4000, raw));
  return hasAction ? Math.max(8000, clamped) : clamped;
}

export function stackScale(index: number): number {
  return Math.max(0.8, 1 - index * 0.05);
}

export function bottomOffset(tab: number, safe: number, keyboard: number, gap = 12): number {
  return Math.max(tab + safe, keyboard) + gap;
}`;

export const theme = {
  id: "71",
  slug: "71-toast-banner-alert-micro-craft",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "トースト・バナー・アラートの細部解剖",
    en: "Toast / Banner / Alert Micro-Craft",
  },
  summary:
    "一時停止タイマー、スタック圧縮、同一ID集約、スワイプ閉じ、Undo寿命、Safe Area、aria-live、バナー記憶の細部を仕上げる。",
  tldr: {
    lead: "テーマ48の器の、消え方・重なり・下端の仕上げ",
    body: "残り時間はホバー/フォーカス/押下で止める。同IDは1枚更新、最大3枚圧縮、下端は tab+safe+12、Undoは8秒以上。",
  },
  sharedPrinciples: [
    "durationMs = clamp(4000, 10000, 2500 + charCount×80)；アクション付きは max(8000, duration)。",
    "scale = 1 − index×0.05、見える最大3枚、同一 id は置き換え。",
    "bottom = max(tab+safe, keyboard) + 12；polite / assertive を分離。",
    "バナーは高さ予約と dismiss id の記憶。",
  ],
  termIds: [
    "toast-pausable-timer",
    "toast-stack-collapse",
    "toast-dedupe-id",
    "toast-swipe-dismiss",
    "toast-undo-lifespan",
    "toast-safe-area-offset",
    "toast-aria-live",
    "banner-dismiss-persistence",
  ],
  demos: [
    {
      id: "timer",
      title: "具体例① ホバー・フォーカスで止まるタイマー",
      caption: "6秒バーが Before では止まらず、After ではホバーと focus-within で pause します。",
      file: "demos/TimerDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "stack",
      title: "具体例② スタックの圧縮と重複集約",
      caption: "連打での積み上げと、同一「保存しました」の id 更新を Before/After で比べられます。",
      file: "demos/StackDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "safe-area",
      title: "具体例③ Safe Area とタブバー回避",
      caption: "下端固定の Before と tab+safe+gap の After、キーボード表示を模型で比較できます。",
      file: "demos/SafeAreaDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem: "読む前に消える、同じ通知が縦に塞ぐ、タブバーと重なる、バナーが本文をずらし続ける。",
    cognitiveOrStructural:
      "通知は作業を邪魔しないが、寿命と位置が読む人のペースと一致しないと操作を止める。",
    whyItSolves:
      "残り時間の一時停止、圧縮と dedupe、下端オフセット、polite と dismiss 記憶で破綻を防ぐ。",
    practicalPrinciples:
      "remainingMs、visible limit=3、id 更新、undo≥8s、env(safe-area-inset-bottom)。",
  },
  engineering: {
    conclusion:
      "最短4秒、3枚上限、id 重複、矩形重なり、aria-live 有無は検知可能。しつこさは部分検知。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "duration < 4000ms",
        detect: "possible",
        autofix: "possible",
        tools: ["定数検査"],
        notes: "下限へ。",
      },
      {
        target: "同一 id 複数枚",
        detect: "possible",
        autofix: "possible",
        tools: ["状態検査"],
        notes: "マージへ。",
      },
      {
        target: "タブバーとの交差",
        detect: "possible",
        autofix: "partial",
        tools: ["bounds"],
        notes: "offset 提案。",
      },
    ],
    rootCauses: ["再表示してよいバナー変化は意味判断。", "圧縮の奥行き感は知覚。"],
    realisticApproach: "秒数・件数・重なりを CI、読みやすさは実機確認。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe"],
      impossibleReason: "polite/assertive の境界は文言次第。",
      guardrails: ["aria-live=polite on status", "animation-play-state: paused"],
      codeExample: {
        language: "css",
        title: "一時停止",
        source: `.toast:hover .bar { animation-play-state: paused; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["390px"],
      impossibleReason: "キーボード高さは動的。",
      guardrails: ["bottom: calc(tab + env(safe-area-inset-bottom) + 12px)"],
      codeExample: {
        language: "css",
        title: "下端",
        source: `.toast-region { bottom: calc(52px + env(safe-area-inset-bottom) + 12px); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI"],
      impossibleReason: "標準トースト無し・オーバーレイ自前。",
      guardrails: ["safeAreaInset", "scenePhase でタイマー停止"],
      codeExample: {
        language: "swift",
        title: "寿命",
        source: `func durationMs(charCount: Int) -> Double`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Snackbar"],
      impossibleReason: "キュー1件基本。",
      guardrails: ["Snackbar above nav", "action snackbar longer"],
      codeExample: {
        language: "kotlin",
        title: "Snackbar",
        source: `SnackbarHost(hostState) { data -> Snackbar(data) }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["pausable timer", "stack max 3", "polite live region"],
      constraints: ["Undo ≥ 8s"],
      interactions: ["hover pause", "閉じるボタン"],
      detectionNotes: "バー animation-play-state。",
      sourceIds: ["aria-live-region"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["safe area bottom", "押下で pause"],
      constraints: ["44px アクション"],
      interactions: ["スワイプ dismiss"],
      detectionNotes: "タブバー交差。",
      sourceIds: ["aria-live-region"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["オーバーレイ remainingMs", "非アクティブで停止"],
      constraints: ["VoiceOver 中は消さない"],
      interactions: ["action 長寿命"],
      detectionNotes: "safeAreaInset。",
      sourceIds: ["aria-live-region"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Snackbar 順次", "FAB/nav 回避"],
      constraints: ["TalkBack"],
      interactions: ["スワイプ"],
      detectionNotes: "1件キュー。",
      sourceIds: ["aria-live-region"],
    },
  },
  checklist: [
    "トーストは読み中に止まり、文字数に応じた4〜10秒、連打で最大3枚圧縮・同ID更新か。",
    "Undo は8秒以上、下端はタブと Safe Area を避け、案内は polite・緊急のみ assertive か。",
    "バナーは本文を不必要にずらさず、閉じた内容を無変化で再表示していないか。",
  ],
  relatedThemeIds: ["48", "29", "17"],
  sourceIds: ["aria-live-region", "mdn-css-animation", "toast-snackbar"],
  designEngineering: {
    verdict:
      "duration、scale、bottom offset、id マージは式化できる。再表示の意味と圧縮の自然さは判断。",
    summary: "durationMs(char)；scale=1−0.05·i；bottom=max(tab+safe,kb)+12。",
    formalizableShare: 0.78,
    definitions: [
      { term: "remainingMs", meaning: "自動消去までの残りミリ秒（停止中は減らさない）。" },
      { term: "index", meaning: "手前を0としたスタック内の位置。" },
    ],
    codeExample: { language: "typescript", title: "寿命と下端", source: TOAST_CRAFT_TS },
    boundary: {
      computable: ["duration 下限", "stack scale", "bottom offset", "id 一意"],
      tunable: ["フェード圧縮 12px", "Undo 8s"],
      humanJudgment: ["バナー再表示条件", "圧縮の奥行き感"],
    },
    lanes: { android: { notes: "Snackbar 1件キュー", formula: "順次表示" } },
  },
} satisfies CompleteTheme;
