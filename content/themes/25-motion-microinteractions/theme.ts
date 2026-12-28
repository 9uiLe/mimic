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
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
    },
    ios: {
      status: "applies",
      role: "applies",
    },
    android: {
      status: "applies",
      role: "applies",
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
