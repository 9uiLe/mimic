import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "48",
  slug: "48-toast-banner-alert",
  status: "complete",
  category: "components-craft",
  title: { ja: "Toast / Banner / Alert", en: "Toast / Banner / Alert" },
  summary: "一時通知・持続通知・即時警告の寿命と優先度を分ける。",
  tldr: {
    lead: "自動消滅 Toast に対応必須エラーを絶対に入れない",
    body: "info/success は Toast、systemState は Banner、actionable-error は Inline Alert。表示時間は文字数から算出し、同時トーストは1件まで。",
  },
  sharedPrinciples: [
    "エラーは問題箇所の直近に固定表示する。",
    "オフライン等は解消まで Banner を残す。",
    "可逆操作は Undo 付き Toast でテンポを保つ。",
    "下部はタブバー＋safe-area 分オフセットする。",
  ],
  termIds: [
    "toast-snackbar",
    "persistent-banner",
    "inline-alert",
    "aria-live-region",
    "toast-queue",
  ],
  demos: [
    {
      id: "toast-banner-alert",
      title: "具体例：Toast / Banner / Inline の Before / After",
      caption: "Before の危険な2秒エラートーストと、After の3部品分担を切り替えて比較できます。",
      file: "demos/ToastBannerAlertDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "エラーをトーストにすると読み終わる前に消え、オフラインを一度だけ出すと理由を忘れる。トーストが CTA を覆うと操作を邪魔する。",
    cognitiveOrStructural:
      "緊急度×永続性×スコープの3軸で部品が決まる。視線移動が少ない Inline は修正行動を促す。",
    whyItSolves:
      "型で error を Toast に流せなくすると設計ミスを防ぎ、Banner は状態を、Undo Toast は安全と速度を両立する。",
    practicalPrinciples:
      "resolveFeedbackSpec で表面を決定論的に選び、maxVisibleToasts=1 と duration 下限を Manager で強制する。",
  },
  engineering: {
    conclusion: "時間・キュー・型制約は自動化可能。文言の有用性と重大度は人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "Toast < 4秒",
        detect: "possible",
        autofix: "possible",
        tools: ["ToastManager"],
        notes: "引数短縮を禁止。",
      },
      {
        target: "error 型の Toast",
        detect: "possible",
        autofix: "partial",
        tools: ["型システム"],
        notes: "Inline 型へ。",
      },
      {
        target: "タブバー重なり",
        detect: "possible",
        autofix: "possible",
        tools: ["レイアウト定数"],
        notes: "bottomOffset 計算。",
      },
    ],
    rootCauses: [
      "HTTP コードだけでは Banner vs Inline が決まらない。",
      "コピーの具体性はドメイン知識。",
    ],
    realisticApproach: "型と時間を CI で守り、コピーと重大度はレビューする。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
    },
    "web-mobile": {
      status: "applies",
      role: "core",
    },
    ios: {
      status: "applies",
      role: "core",
    },
    android: {
      status: "applies",
      role: "core",
    },
  },
  checklist: [
    "修正必須エラーが Toast ではなく Inline か。",
    "Toast が4秒以上でタブ/CTA と重ならないか。",
    "オフライン等が Banner で常駐しているか。",
  ],
  relatedThemeIds: ["17", "41", "47", "49"],
  sourceIds: ["material-3-snackbar", "wcag-name-role-value", "apple-hig-alerts"],
  designEngineering: {
    verdict: "重大度マトリクスと表示時間は決定論的。重要度分類とコピーは人が決める。",
    summary: "actionable→inline(null)、system→banner、info→toast(clamp 4-8s)、maxVisibleToasts=1。",
    formalizableShare: 0.9,
    definitions: [
      { term: "T_ms", meaning: "clamp(4000, 2000+chars*80, 8000)。Undo は floor 5000。" },
      { term: "surface", meaning: "toast | banner | inline-alert の3値。" },
    ],
    codeExample: {
      language: "typescript",
      title: "resolveFeedbackSpec",
      source: `export function resolveFeedbackSpec(severity: string, message: string, undo = false) {
  if (severity === "actionable-error") return { surface: "inline-alert", durationMs: null };
  if (severity === "system-warning") return { surface: "banner", durationMs: null };
  const ms = Math.min(8000, Math.max(undo ? 5000 : 4000, 2000 + message.length * 80));
  return { surface: "toast", durationMs: ms };
}`,
    },
    boundary: {
      computable: ["表示時間", "同時1件", "Z-index 秩序", "bottomOffset", "error≠toast 型"],
      tunable: ["chars*80 係数", "8秒上限"],
      humanJudgment: ["致命的か軽微か", "Undo vs 確認 dialog", "オフライン時の許可操作"],
    },
    lanes: {
      "web-mobile": { notes: "safe-area + tabBar。", formula: "bottom = safe + tab + 12" },
    },
  },
} satisfies CompleteTheme;
