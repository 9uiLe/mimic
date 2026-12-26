import type { CompleteTheme } from "../../../schema/theme";

const CRAFT_TS = `/** W_loading = outerWidth measured at idle */
export function lockedMinWidth(idleOuterWidth: number, loading: boolean): number | undefined {
  return loading ? idleOuterWidth : undefined;
}

/** padX ≈ k × padY, 1.5 ≤ k ≤ 2.0 */
export function opticalPadding(padY: number, k = 1.75): { padY: number; padX: number } {
  return { padY, padX: Math.round(padY * k) };
}

type DestructivePhase = "armed" | "confirm" | "idle";
export function nextDestructive(phase: DestructivePhase, event: "tap"): DestructivePhase {
  if (phase === "idle" && event === "tap") return "armed";
  if (phase === "armed" && event === "tap") return "confirm";
  return phase;
}`;

export const theme = {
  id: "63",
  slug: "63-button-micro-craft",
  status: "complete",
  category: "components-craft",
  title: { ja: "ボタンの細部解剖", en: "Button Micro-Craft" },
  summary:
    "光学補正・ヒット領域・表面の光・押下感・ローディング安定・フォーカスなど、1個のボタンの内側を仕上げる。",
  tldr: {
    lead: "ボタンの階層の次は、1個あたりの光学・触覚・安定性を式で閉じ込める段階",
    body: "光学パディングと表面ハイライトで「整って見える」塗りにし、ヒットスロップと押下スケールで押しやすさを返します。Loading は幅を idle と同じに固定し、:focus-visible は二重リング。破壊的操作は二段階で誤爆を防ぎます。",
  },
  sharedPrinciples: [
    "padX = k × padY（1.5 ≤ k ≤ 2.0）で光学余白をそろえ、アイコン gap はトークン固定。",
    "見た目が小さくても H_hit = max(44pt, H_visual) をヒットスロップで満たす。",
    "idle 幅を記録し Loading 中は W_loading = W_idle で横シフトをゼロにする。",
    "キーボードだけ :focus-visible の二重リング、破壊的は armed → confirm の二段階。",
  ],
  termIds: [
    "optical-button-padding",
    "button-hit-slop",
    "button-surface-highlight",
    "button-press-scale",
    "width-locked-loading",
    "focus-visible-dual-ring",
    "destructive-two-step",
  ],
  demos: [
    {
      id: "button-craft-lab",
      title: "具体例① 光学・表面・押下・フォーカス・破壊的二段階",
      caption:
        "Before / After で平板な塗りと、光学余白・ハイライト・押下スケール・二重フォーカス・削除の二段階を比較できます。",
      file: "demos/ButtonCraftLabDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "button-loading-stable",
      title: "具体例② 幅が動く Loading と幅固定 Loading",
      caption:
        "ラベル→スピナーでボタン幅が変わる Before と、idle 幅固定の After を状態ボタンで切り替えられます。",
      file: "demos/ButtonLoadingStableDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "button-hit-slop",
      title: "具体例③ 見た目サイズとヒット領域",
      caption:
        "小さく見えるボタンでもヒットスロップで 44px 相当を満たす Before / After をオーバーレイ表示で確認できます。",
      file: "demos/ButtonHitSlopDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "階層は正しくても、余白のばらつき・平面な塗り・Loading での幅変化・細いフォーカス・削除の一発押しで、安っぽさと誤操作が残ります。",
    cognitiveOrStructural:
      "人は面のハイライトと押下変形で「押せた」を感知し、幅が動くと視線が再定位します。危険操作は一度の塗りボタンでは抑制できません。",
    whyItSolves:
      "光学・ヒット・幅固定・二重フォーカス・二段階削除をトークン化すると、1個のボタンだけでも完成度と安全性が上がります。",
    practicalPrinciples:
      "コンポーネント API で pad 比・minHit・W_idle 記録を強制し、破壊的は別フェーズのラベルに差し替える。",
  },
  engineering: {
    conclusion:
      "幅変化・当たり判定・focus-visible・二段階削除の状態機械は検知できる。光学 inset の微調整はブランド判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "Loading 時の幅変化",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright bounding box", "デモ比較"],
        notes: "min-width に idle 幅を渡せる。",
      },
      {
        target: "ヒット領域 44 未満",
        detect: "possible",
        autofix: "partial",
        tools: ["axe target-size", "ヒットオーバーレイ"],
        notes: "padding で拡張可能。",
      },
      {
        target: ":focus-visible 未設定",
        detect: "possible",
        autofix: "partial",
        tools: ["axe", "Tab 走査"],
        notes: "二重リングは設計トークン。",
      },
      {
        target: "破壊的一発実行",
        detect: "partial",
        autofix: "impossible",
        tools: ["状態機械レビュー"],
        notes: "armed フェーズの有無を DOM で検知しづらい。",
      },
    ],
    rootCauses: [
      "光学補正はフォントとアイコンセットに依存する。",
      "押下 scale はブランドの動き方針と衝突しうる。",
      "二段階削除のコピーは製品ポリシー次第。",
    ],
    realisticApproach:
      "幅・ヒット・フォーカスを CI で検査し、表面ハイライトと破壊的コピーはレビューで統一する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe-core"],
      impossibleReason: "光学 inset の最終 px はブランド判断。",
      guardrails: [
        ":focus-visible で outline と box-shadow の二重リング。",
        "loading 時 min-width: var(--btn-idle-width)。",
      ],
      codeExample: {
        language: "css",
        title: "二重フォーカスと押下",
        source: `.btn-craft:focus-visible {
  box-shadow: 0 0 0 2px var(--color-bg), 0 0 0 4px var(--color-focus);
}
@media (prefers-reduced-motion: no-preference) {
  .btn-craft:active { transform: scale(0.98); }
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px", "axe target-size"],
      impossibleReason: "親指圏配置は画面レイアウト次第。",
      guardrails: [
        "min-height 44px と透明 padding でヒットスロップ。",
        "loading 中 pointer-events: none。",
      ],
      codeExample: {
        language: "css",
        title: "ヒットスロップ",
        source: `.btn-compact {
  min-height: 44px;
  min-width: 44px;
  padding: var(--space-8) var(--space-12);
  touch-action: manipulation;
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview", "Accessibility Inspector"],
      impossibleReason: "押下 scale の有無は HIG とブランドの折衷。",
      guardrails: ["contentShape でヒットを拡張。", "GeometryReader で idle 幅を保持。"],
      codeExample: {
        language: "swift",
        title: "幅固定 Loading",
        source: `@State private var idleWidth: CGFloat = 0
Button(action: save) { label }
  .background(GeometryReader { g in Color.clear.onAppear { idleWidth = g.size.width } })
  .frame(minWidth: isLoading ? idleWidth : nil)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Accessibility Scanner"],
      impossibleReason: "表面 elevation の強さはテーマ依存。",
      guardrails: ["minimumInteractiveComponentSize()。", "破壊的は確認ダイアログか二段階ラベル。"],
      codeExample: {
        language: "kotlin",
        title: "押下スケール",
        source: `val scale by animateFloatAsState(if (pressed) 0.98f else 1f)
Button(modifier = Modifier.graphicsLayer { scaleX = scale; scaleY = scale }) { Text("保存") }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "hover は fine pointer のみ、focus-visible はキーボードのみ太枠。",
        "表面ハイライトと押下 scale で手応えを返す。",
      ],
      constraints: ["二重リングが隣接コントロールと重ならないこと。"],
      interactions: ["Space / Enter で押下、Loading は aria-busy。"],
      detectionNotes: "Tab 走査と idle/loading 幅計測。",
      sourceIds: ["mdn-focus-visible", "wcag-focus-visible", "apple-hig-buttons"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "ヒットスロップで小さく見せても 44px。",
        "幅固定 loading で隣 UI を動かさない。",
      ],
      constraints: ["safe-area とブラウザ UI。"],
      interactions: ["active で即時フィードバック。"],
      detectionNotes: "390px で target-size とオーバーレイ。",
      sourceIds: ["wcag-target-size-minimum", "hoober-hold-mobile"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["buttonStyle で表面と押下を固定。", "reduce motion で scale オフ。"],
      constraints: ["Dynamic Type でも minHeight 44。"],
      interactions: ["破壊的は alert 二段階。"],
      detectionNotes: "Inspector で frame と traits。",
      sourceIds: ["apple-hig-buttons", "apple-hig-motion"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["48dp 最小と ripple。", "idle 幅記録で loading 安定。"],
      constraints: ["フォントスケール時の高さ。"],
      interactions: ["二段階削除ラベル。"],
      detectionNotes: "semantics bounds と onSizeChanged。",
      sourceIds: ["material-3-button-spec", "material-3"],
    },
  },
  checklist: [
    "光学 padX/padY 比と表面ハイライトがトークン化されているか。",
    "Loading で幅が idle と同じか、ヒットが 44 以上か。",
    ":focus-visible の二重リングと破壊的操作の二段階があるか。",
  ],
  relatedThemeIds: ["41", "53", "56", "33"],
  sourceIds: [
    "mdn-focus-visible",
    "material-3-button-spec",
    "apple-hig-buttons",
    "wcag-target-size-minimum",
    "wcag-focus-visible",
  ],
  designEngineering: {
    verdict:
      "余白比・ヒット・幅固定・押下係数・二段階状態は式化できる。ハイライト色は調整可能領域。",
    summary:
      "padX = k·padY；H_hit = max(44, H_vis)；W_load = W_idle；scale_active ∈ [0.97,0.98]；destructive: idle→armed→confirm。",
    formalizableShare: 0.7,
    definitions: [
      { term: "k", meaning: "光学パディング比。padX / padY、通常 1.5〜2.0。" },
      { term: "W_idle", meaning: "Default 表示時のボタン outerWidth。" },
      {
        term: "armed",
        meaning: "破壊的ボタンが確認待ちのフェーズ。ラベルが「完全に削除」へ変わる。",
      },
    ],
    codeExample: {
      language: "typescript",
      title: "光学余白・幅固定・二段階削除",
      source: CRAFT_TS,
    },
    boundary: {
      computable: [
        "padX/padY 比",
        "min hit 44/48",
        "W_loading = W_idle",
        "focus-visible 擬似クラス",
        "destructive 状態遷移",
      ],
      tunable: ["k", "scale 0.97 vs 0.98", "ハイライト不透明度"],
      humanJudgment: ["表面グラデのブランド適合", "二段階コピー", "アイコン optical inset"],
    },
    lanes: {
      ios: { notes: "contentShape + minHeight。", formula: "H_hit = max(44pt, H_visual)" },
      android: {
        notes: "minimumInteractiveComponentSize。",
        formula: "W_loading = measuredIdleDp",
      },
    },
  },
} satisfies CompleteTheme;
