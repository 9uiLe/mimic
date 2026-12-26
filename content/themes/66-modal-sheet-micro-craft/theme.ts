import type { CompleteTheme } from "../../../schema/theme";

const MODAL_CRAFT_TS = `const SHEET_H = 196;
const DISMISS_RATIO = 0.35;
const VELOCITY_LIMIT = 500;
const RUBBER_C = 72;

export function exitDuration(enterMs: number): number {
  return Math.round(enterMs * 0.65);
}

export function shouldDismiss(dy: number, height: number, vy: number): boolean {
  return dy > 0 && (dy > height * DISMISS_RATIO || vy > VELOCITY_LIMIT);
}

export function rubberVisual(d: number, c = RUBBER_C): number {
  if (d <= 0) return 0;
  return c * Math.log(1 + d / c);
}`;

export const theme = {
  id: "66",
  slug: "66-modal-sheet-micro-craft",
  status: "complete",
  category: "components-craft",
  title: { ja: "モーダル・ボトムシートの細部解剖", en: "Modal & Bottom Sheet Micro-Craft" },
  summary:
    "開閉の非対称・スクリム・スクロールロック・フォーカス復帰・デテント判定・引き継ぎなど、オーバーレイの出入りの細部を仕上げる。",
  tldr: {
    lead: "テーマ47で選んだ器の、その触れた瞬間の仕上げ",
    body: "開くより閉じるを速く、スクリムと横ズレを抑え、シートは距離か速度で閉じ、フォーカスは戻す。ハンドル44px、境界の影は続きがあるときだけ。",
  },
  sharedPrinciples: [
    "t_exit ≈ 0.65 × t_enter。ダイアログの transform-origin は中央、シートは下端。",
    "scrollbar-gutter: stable と overscroll-behavior: contain で横ズレと貫通を防ぐ。",
    "shouldDismiss = (dy > height × 0.35) || (vy > 500)。上方向はラバーバンド。",
    "未保存時だけライトディスミスを止め、閉じたらトリガーへフォーカス復帰。",
  ],
  termIds: [
    "entrance-exit-asymmetry",
    "backdrop-scrim",
    "scrollbar-gutter-stable",
    "modal-focus-restoration",
    "sheet-dismiss-threshold",
    "nested-scroll-handoff",
    "sheet-grabber-hit",
    "scroll-edge-shadow",
  ],
  demos: [
    {
      id: "modal-motion",
      title: "具体例① 出現・退場アニメーション比較",
      caption:
        "同じトリガーで開閉し、Before の同速フェードと After の非対称 scale＋fade を比べられます。",
      file: "demos/ModalMotionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "sheet-threshold",
      title: "具体例② ドラッグしきい値と速度判定",
      caption:
        "移動距離（高さの%）と下向き速度をスライダーで指定し、閉じる／戻る判定を再現できます。",
      file: "demos/SheetThresholdDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "scroll-lock",
      title: "具体例③ 背景の横ズレとフォーカス復帰",
      caption:
        "スクロールバー消失による 15px シフトの Before と gutter 確保の After、閉じたあとのフォーカス表示を比較できます。",
      file: "demos/ScrollLockDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "開閉が同速で閉じがもっさり、背景が横にずれ、シートが少しの引きで閉じたり閉じなかったり、フォーカスが背後へ抜ける。",
    cognitiveOrStructural:
      "開くときは追視の時間が要り、閉じるときは判断済みなので早く消えるほど次へ戻れる。スクロールバー幅の差は開いた瞬間のガタつきになる。",
    whyItSolves:
      "非対称時間、幕の濃さ、寸法固定のガードレール、距離と速度の OR 判定、先頭でのみドラッグ引き継ぎで層の約束が揃う。",
    practicalPrinciples:
      "Dialog と Sheet に enter/exit duration、shouldDismiss、focus restoration を API 化し、未保存だけ dismiss を無効化する。",
  },
  engineering: {
    conclusion:
      "閉じ時間比、gutter、contain、ハンドル44px、フォーカス復帰は検知できる。幕の濃さとラバーバンドの気持ちよさは部分検知。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "閉じる時間 < 開く時間",
        detect: "possible",
        autofix: "possible",
        tools: ["CSS 転送時間比較", "DevTools"],
        notes: "0.65 倍へ矯正可能。",
      },
      {
        target: "scrollbar-gutter: stable",
        detect: "possible",
        autofix: "possible",
        tools: ["静的 CSS 検査"],
        notes: "html または body へ追加。",
      },
      {
        target: "ハンドルヒット高さ 44px 以上",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright bounds"],
        notes: "見た目4px、当たり44px。",
      },
    ],
    rootCauses: [
      "スクリム濃度は背景明度とブランドに依存する。",
      "引き継ぎの自然さはスクロール慣性と知覚に依存する。",
    ],
    realisticApproach:
      "時間比・gutter・フォーカス復帰を CI に置き、幕と抵抗は実機で開閉レビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe"],
      impossibleReason: "スクリムの適正濃度は背景次第。",
      guardrails: [
        "html { scrollbar-gutter: stable; }",
        ".sheet-body { overscroll-behavior: contain; }",
      ],
      codeExample: {
        language: "css",
        title: "非対称トランジション",
        source: `.dialog {
  transition: opacity 220ms cubic-bezier(0.22, 1.15, 0.36, 1),
    transform 220ms cubic-bezier(0.22, 1.15, 0.36, 1);
}
.dialog.is-closing {
  transition-duration: 140ms;
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "blur が重い端末では半径を下げる判断。",
      guardrails: ["backdrop-filter は 8〜16px", "safe-area-inset-bottom on footer"],
      codeExample: {
        language: "css",
        title: "シートフッター",
        source: `.sheet-footer {
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview"],
      impossibleReason: "標準シートを遅い独自モーションで上書きしない。",
      guardrails: [
        "presentationDetents / presentationDragIndicator",
        "interactiveDismissDisabled(isDirty)",
      ],
      codeExample: {
        language: "swift",
        title: "デテントと未保存ガード",
        source: `SheetBody()
  .presentationDetents([.medium, .large])
  .presentationDragIndicator(.visible)
  .interactiveDismissDisabled(isDirty)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "scrimColor の微調整はテーマ依存。",
      guardrails: ["ModalBottomSheet の標準モーション", "velocity + offset で dismiss"],
      codeExample: {
        language: "kotlin",
        title: "閉じる判定",
        source: `val dismiss = offsetY > sheetHeight * 0.35f || velocityY > 500f`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["Esc で閉じ、Tab トラップ、閉じたらトリガーへ focus。"],
      constraints: ["横ズレゼロ", "二重モーダルを避ける"],
      interactions: ["ライトディスミスは確認なし選択のみ"],
      detectionNotes: "開閉時間と shift px を計測。",
      sourceIds: ["mdn-focus-visible", "mdn-scrollbar-gutter"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["ハーフシート + 44px グラバー", "貫通スクロール contain"],
      constraints: ["safe-area", "heavy blur 回避"],
      interactions: ["フリック dismiss", "先頭でドラッグ引き継ぎ"],
      detectionNotes: "390px でシート内スクロールと背後の透過。",
      sourceIds: ["mdn-overscroll-behavior"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["システム sheet を基本", "未保存は interactiveDismissDisabled"],
      constraints: ["VoiceOver が背後へ行かない"],
      interactions: [".medium / .large デテント"],
      detectionNotes: "標準アニメと独自遅延の差。",
      sourceIds: ["apple-hig-modality"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Material sheet と scrim", "partially expanded"],
      constraints: ["TalkBack フォーカス"],
      interactions: ["ドラッグハンドル標準"],
      detectionNotes: "dismiss しきい値の一貫性。",
      sourceIds: ["apple-hig-modality"],
    },
  },
  checklist: [
    "閉じるアニメは開くより速く、開いた瞬間に背景が横へずれず、シート内スクロールが背後へ抜けていないか。",
    "シートは距離35%超または速度500px/s超で閉じ、上方向はラバーバンド、一覧先頭でのみドラッグへ引き継がれるか。",
    "フォーカスは中に留まり閉じたらトリガーへ戻り、ハンドルは44pxでつかめ、下部は safe-area に重ならないか。",
  ],
  relatedThemeIds: ["47", "57", "56"],
  sourceIds: ["mdn-scrollbar-gutter", "mdn-overscroll-behavior", "apple-hig-modality"],
  designEngineering: {
    verdict:
      "時間比・dismiss 判定・ラバーバンド・フォーカス復帰は式化できる。幕の濃さと引き継ぎの気持ちよさは調整領域。",
    summary:
      "t_exit ≈ 0.65·t_enter；shouldDismiss = (dy > 0.35·h) ∨ (vy > 500)；d_visual = c·ln(1+d/c)。",
    formalizableShare: 0.72,
    definitions: [
      { term: "dy", meaning: "シートを下へ動かした距離（px）。" },
      { term: "vy", meaning: "離した瞬間の下向き速度（px/s）。" },
      { term: "c", meaning: "上方向ラバーバンドの抵抗係数（デモでは 72）。" },
    ],
    codeExample: {
      language: "typescript",
      title: "閉じる判定とラバーバンド",
      source: MODAL_CRAFT_TS,
    },
    boundary: {
      computable: ["enter/exit 比", "shouldDismiss", "rubberVisual", "focus restoration 有無"],
      tunable: ["スクリム不透明度", "blur 半径", "c の大きさ"],
      humanJudgment: ["未保存ガードの要否", "フルへ広げるタイミング", "境界影の濃さ"],
    },
    lanes: {
      ios: { notes: "presentationDetents", formula: "shouldDismiss をカスタム時のみ" },
      android: { notes: "ModalBottomSheetState", formula: "velocity + offset" },
    },
  },
} satisfies CompleteTheme;
