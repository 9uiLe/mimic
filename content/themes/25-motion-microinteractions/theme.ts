import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "25",
  slug: "25-motion-microinteractions",
  status: "complete",
  category: "interaction-motion",
  title: { ja: "モーションとマイクロインタラクション", en: "Motion & Micro-interactions" },
  summary:
    "150〜300ms のイージングと空間連続性で状態変化を伝え、割り込み可能なアニメーションと prefers-reduced-motion 対応を必須の品質にする。",
  tldr: {
    lead: "動きは装飾ではなく、どこから来てどこへ行ったかの説明である",
    body: "マイクロインタラクションは保存成功やシート展開など短いフィードバックです。過長の linear 動きや reduce 無視は酔いと疲労を招きます。Spring は自然だが過剰なオーバーシュートは避けます。",
  },
  sharedPrinciples: [
    "UI 状態遷移は 150〜300ms を基準にし、装飾だけのループアニメを置かない。",
    "シート・モーダルは起点要素との空間連続性を保ち、突然のテレポートを避ける。",
    "アニメーション中も入力を奪わず、割り込み可能（reverse）に設計する。",
    "prefers-reduced-motion では動きを止め、opacity か即時切り替えで同等の情報を渡す。",
  ],
  termIds: [
    "motion-design",
    "easing-spring",
    "spatial-continuity",
    "interruptible-animation",
    "reduce-motion-pref",
  ],
  demos: [
    {
      id: "motion-micro",
      title: "具体例：シートモーションの Before / After",
      caption:
        "linear 長尺・reduce 無視と ease-out・Reduce Motion 対応を切り替え、保存フィードバックとシートの差を確認できます。",
      file: "demos/MotionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "状態変化にアニメーションが無い、または遅すぎて遮断的だと、ユーザーは保存できたか・どこに戻るかを迷い、二重送信や離脱を起こします。",
    cognitiveOrStructural:
      "視覚系は動きでオブジェクトの同一性と因果を補完します。不自然な easing や reduce 無視は前庭覚負荷を上げ、タスクに集中できなくします。",
    whyItSolves:
      "短く意味のあるモーションはフィードバックと空間モデルを同時に渡し、割り込み可能にすることで制御感を維持します。",
    practicalPrinciples:
      "遷移は origin→destination を一貫させ、duration と easing をトークン化し、メディアクエリで reduce を最優先します。",
  },
  engineering: {
    conclusion:
      "reduce-motion クエリの尊重や duration 上限は静的・実行テストで検査できるが、動きの心地よさと空間文脈は人間評価が必要。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "prefers-reduced-motion: reduce 時の transition 無効化",
        detect: "possible",
        autofix: "partial",
        tools: ["stylelint", "Playwright emulation", "ESLint custom"],
        notes: "メディアクエリの有無は検査可能。",
      },
      {
        target: "850ms 超の UI ブロッキング transition",
        detect: "partial",
        autofix: "partial",
        tools: ["CSS 解析", "デザイン Lint"],
        notes: "閾値ルールで検知。",
      },
      {
        target: "pointer-events: none による操作不能時間",
        detect: "partial",
        autofix: "impossible",
        tools: ["Playwright", "interaction tests"],
        notes: "クリック拒否期間を計測。",
      },
      {
        target: "シート展開の空間連続性・フォーカス移動",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザビリティテスト", "デザイン批評"],
        notes: "美的・空間判断は自動不可。",
      },
    ],
    rootCauses: [
      "linear 850ms を『高級感』と誤認し、操作を長時間ロックする。",
      "reduce-motion を実装せず、OS 設定を無視する。",
      "アニメ中にフォーカスが消え、キーボード・スクリーンリーダー利用者が迷子になる。",
    ],
    realisticApproach:
      "motion トークンと reduce ブランチをデザインシステムに組み込み、Playwright で reduced-motion エミュレーションを CI に含める。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright", "stylelint", "Chrome DevTools emulation"],
      impossibleReason: "イージング曲線の体験品質は数値だけでは決まらない。",
      guardrails: [
        "@media (prefers-reduced-motion: reduce) で transition を無効化。",
        "dialog open 時にフォーカストラップと escape で interrupt。",
      ],
      codeExample: {
        language: "css",
        title: "Reduce Motion で動きを止める",
        source: `@media (prefers-reduced-motion: reduce) {
  .sheet { transition: none; }
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["390px Playwright", "Lighthouse"],
      impossibleReason: "片手でシートを閉じられる感触は実機評価が必要。",
      guardrails: [
        "ボトムシートは 220ms ease-out 前後をトークン化。",
        "velocity ベース dismiss を reduce 時は無効化。",
      ],
      codeExample: {
        language: "typescript",
        title: "matchMedia で reduce を読む",
        source: `const reduce =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["UITests", "Accessibility Inspector", "SwiftUI previews"],
      impossibleReason: "Spring パラメータの気持ちよさは HIG 文脈の判断。",
      guardrails: [
        "accessibilityReduceMotion を View で読み reduceAnimation。",
        "sheet は detent と drag indicator で中断可能に。",
      ],
      codeExample: {
        language: "swift",
        title: "Reduce Motion を SwiftUI で尊重",
        source: `@Environment(\\.accessibilityReduceMotion) private var reduceMotion`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose UI Test", "Animation duration lint"],
      impossibleReason: "Material Motion のメタファー逸脱は批評が必要。",
      guardrails: [
        "LocalAccessibilityManager で reduce motion を確認。",
        "ModalBottomSheet は swipe dismiss とキーボードを両立。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose でアニメーション短縮",
        source: `val spec = if (reduceMotion) snap() else tween(220, easing = FastOutSlowInEasing)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "フォーカス移動はアニメと同期し、見えない位置に飛ばさない。",
        "hover メニューは delay と reduce を両立。",
      ],
      constraints: [
        "キーボード Esc でモーダルを即閉じ reduce 時も同様。",
        "自動再生ループ背景を置かない。",
      ],
      interactions: [
        "保存成功は toast + 非ブロッキング。",
        "ページ遷移は VIEW_TRANSITION を reduce で切替。",
      ],
      detectionNotes:
        "Playwright で prefers-reduced-motion エミュレーションと tab フォーカスを検査する。",
      sourceIds: ["mdn-prefers-reduced-motion", "apple-hig-motion", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "ボトムシートは親指で閉じられ、展開中もスクロール領域を明確に。",
        "タップフィードバックは 150ms 以内。",
      ],
      constraints: [
        "viewport 変化でシート高さが跳ねない。",
        "reduce 時はフルページ即時切替を許容。",
      ],
      interactions: [
        "pull-to-refresh とシート drag のジェスチャ競合を避ける。",
        "保存中ボタンはインライン progress。",
      ],
      detectionNotes: "390px で animation-duration と pointer-events をトレースする。",
      sourceIds: ["mdn-prefers-reduced-motion", "material-motion", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: ["HIG Motion: 意味のある短い遷移。", "matchedGeometry で空間連続性。"],
      constraints: ["Reduce Motion ON で hero アニメを無効。", "VoiceOver で状態変化を announce。"],
      interactions: [
        "シート半展開は interrupt して再ドラッグ可能。",
        "success haptic は reduce と独立に検討。",
      ],
      detectionNotes: "UITest で accessibilityReduceMotion シミュレーションを切替える。",
      sourceIds: ["apple-hig-motion", "mdn-prefers-reduced-motion", "apple-hig-accessibility"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material Motion の container transform を濫用しない。",
        "共有軸で階層を伝える。",
      ],
      constraints: [
        "Predictive back とカスタムアニメの整合。",
        "TalkBack で enter/exit を読める。",
      ],
      interactions: [
        "ModalBottomSheet の animateTo はユーザー入力で中断。",
        "ボタン ripple は reduce で抑制可。",
      ],
      detectionNotes: "Compose テストで reduce motion フラグ ON の duration を期待値比較する。",
      sourceIds: ["material-motion", "mdn-prefers-reduced-motion", "android-compose-a11y"],
    },
  },
  checklist: [
    "主要遷移が 150〜300ms（または reduce 時は即時）になっているか。",
    "prefers-reduced-motion / accessibilityReduceMotion を尊重しているか。",
    "アニメーション中も Esc・戻る・第二タップで中断または完了できるか。",
  ],
  relatedThemeIds: ["24", "17", "09"],
  sourceIds: ["mdn-prefers-reduced-motion", "apple-hig-motion", "material-motion", "wcag-22"],
} satisfies CompleteTheme;
