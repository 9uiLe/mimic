import type { CompleteTheme } from "../../../schema/theme";

const SEL_CRAFT_TS = `export const THUMB_IDLE = 26;
export const THUMB_PRESSED = Math.round(THUMB_IDLE * 1.22 * 10) / 10;

export type SavePhase = "idle" | "saving";

export function onSyncTap(phase: SavePhase): SavePhase {
  return phase === "saving" ? phase : "saving";
}

export function pillTranslate(index: number): string {
  return \`translateX(\${index * 100}%)\`;
}`;

export const theme = {
  id: "68",
  slug: "68-selection-controls-micro-craft",
  status: "complete",
  category: "components-craft",
  title: { ja: "選択コントロールの細部解剖", en: "Selection Controls Micro-Craft" },
  summary:
    "ヒット領域・Switch の手応え・中間状態・スライディングピル・楽観的更新など、選択部品の触れた瞬間の細部を仕上げる。",
  tldr: {
    lead: "テーマ44の使い分けの、その内側の手触り",
    body: "label で行全体 44px、押下中サム伸長、親チェックの mixed、ピルは translateX、保存は楽観＋失敗ロールバックと連打排他。",
  },
  sharedPrinciples: [
    "見た目 18px のまま行全体を label/button で 44px 以上のヒットに。",
    "w_pressed ≈ 1.22 × w_idle、離すときスプリングで滑る。",
    "親チェックは mixed を aria-checked=mixed で示す。",
    "Segmented はピル移動 + 太字幅の事前確保、Switch 保存中は入力を無視。",
  ],
  termIds: [
    "selection-dead-zone",
    "switch-thumb-elongation",
    "checkbox-indeterminate-draw",
    "segmented-sliding-pill",
    "first-line-control-align",
    "optimistic-switch-rollback",
    "roving-radio-tab",
    "switch-track-inset",
  ],
  demos: [
    {
      id: "selection-hit-area",
      title: "具体例① デッドゾーンとラベル一体のヒット領域",
      caption:
        "箱だけが反応する Before と、行全体が反応する After を比較し、反応回数を数えられます。",
      file: "demos/SelectionHitAreaDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "selection-motion",
      title: "具体例② Switch サム伸長と Segmented ピル",
      caption: "押下中のサム幅変化と、太字幅を確保したスライディングピルを上下で比較できます。",
      file: "demos/SelectionMotionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "selection-state",
      title: "具体例③ 中間状態と楽観的更新",
      caption: "親の一部選択と、保存フェーズ＋失敗ロールバック（手動で結果適用）を試せます。",
      file: "demos/SelectionStateDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem: "ラベル横の隙間が死に、Switch が瞬時切替、Segmented で幅が揺れ、保存失敗が見えない。",
    cognitiveOrStructural:
      "小さな印は見た目と押せる範囲を分けないと押し損ねる。押下中の手応えがないと二度押しする。",
    whyItSolves: "行一体ヒット、伸長とピル移動、mixed と状態機械で期待とフィードバックが揃う。",
    practicalPrinciples:
      "Toggle/Checkbox を label 包み、Switch に pressed 幅、Segmented に hidden bold 幅、保存に phase。",
  },
  engineering: {
    conclusion:
      "ヒット44、label 関連、mixed 属性、選択時幅揺れ、focus-visible は検知可能。手応えの心地よさは不可。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "ヒット 44 未満",
        detect: "possible",
        autofix: "partial",
        tools: ["axe target-size"],
        notes: "行高と bounding box で検査。",
      },
      {
        target: "太字で幅が揺れる",
        detect: "possible",
        autofix: "possible",
        tools: ["幅前後比較"],
        notes: "選択前後の outerWidth 差分。",
      },
      {
        target: "outline:none のみ",
        detect: "possible",
        autofix: "partial",
        tools: ["axe"],
        notes: ":focus-visible を足す",
      },
    ],
    rootCauses: ["サム弾みの倍率はブランド判断。", "checkbox vs switch の選択は用途判断。"],
    realisticApproach: "寸法と属性を CI、弾みと部品選択は標準部品比較レビュー。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe", "Tab 走査"],
      impossibleReason: "1.22 倍が心地よいかは知覚。",
      guardrails: ["label で行包み", ":focus-visible 2px"],
      codeExample: {
        language: "css",
        title: "行ヒット",
        source: `.choice { min-height: 44px; display: flex; gap: 8px; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["390px target-size"],
      impossibleReason: "ハプティクスは端末依存。",
      guardrails: ["touch-action: manipulation", "行全体 label"],
      codeExample: {
        language: "css",
        title: "ピル移動",
        source: `.pill { transform: translateX(calc(var(--i) * 100%)); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview"],
      impossibleReason: "カスタム ToggleStyle の弾み調整。",
      guardrails: ["contentShape", "sensoryFeedback", "Picker segmented"],
      codeExample: {
        language: "swift",
        title: "pressed 幅",
        source: `let w = pressed ? thumbIdle * 1.22 : thumbIdle`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose"],
      impossibleReason: "Material Switch の押下拡大の強さ。",
      guardrails: ["minimumInteractiveComponentSize", "SingleChoiceSegmentedButtonRow"],
      codeExample: {
        language: "kotlin",
        title: "48dp",
        source: `Modifier.minimumInteractiveComponentSize()`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [":focus-visible のみ太枠", "ラジオ roving tabindex"],
      constraints: ["Space で toggle"],
      interactions: ["矢印キーでラジオ移動"],
      detectionNotes: "Tab 停まり場所",
      sourceIds: ["mdn-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["行 44px", "ピルは transform"],
      constraints: ["16px 以上ラベル推奨"],
      interactions: ["タップで即時 switch"],
      detectionNotes: "390px デッドゾーン",
      sourceIds: ["wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["標準 Toggle 伸長", "Picker segmented"],
      constraints: ["reduce motion"],
      interactions: ["sensoryFeedback"],
      detectionNotes: "VoiceOver mixed",
      sourceIds: ["apple-hig-modality"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["M3 switch 押下拡大", "Segmented button"],
      constraints: ["48dp"],
      interactions: ["HapticFeedback 任意"],
      detectionNotes: "tri-state checkbox",
      sourceIds: ["material-3"],
    },
  },
  checklist: [
    "ラベルと隙間を押して切り替わり、行高 44px 以上で複数行は 1 行目中央に揃っているか。",
    "Switch は押下反応と滑る移動、Segmented はピル移動で幅が揺れないか。",
    "親 mixed、保存失敗ロールバック、キーボード focus-visible とラジオ矢印キーがあるか。",
  ],
  relatedThemeIds: ["44", "63", "56"],
  sourceIds: ["mdn-focus-visible", "wcag-target-size-minimum"],
  designEngineering: {
    verdict: "ヒット高、1.22 倍、ピル translateX、保存 phase は式化できる。心地よさは調整領域。",
    summary: "H_hit≥44；w_pressed=1.22·w_idle；translateX=i×100%；saving 中は tap 無視。",
    formalizableShare: 0.71,
    definitions: [
      { term: "w_idle", meaning: "Switch サムの通常幅（26px）。" },
      { term: "SavePhase", meaning: "idle | saving — saving 中は連打を無視。" },
    ],
    codeExample: { language: "typescript", title: "選択コントロール式", source: SEL_CRAFT_TS },
    boundary: {
      computable: ["min-height 44", "thumb ratio", "pill index", "saving 排他"],
      tunable: ["1.15〜1.3 倍", "スプリング曲線"],
      humanJudgment: ["switch vs checkbox", "ハプティクス強度"],
    },
    lanes: {
      ios: { notes: "ToggleStyle", formula: "w_pressed" },
      android: { notes: "M3 Switch", formula: "48dp" },
    },
  },
} satisfies CompleteTheme;
