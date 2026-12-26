import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "47",
  slug: "47-modal-dialog-sheet",
  status: "complete",
  category: "components-craft",
  title: { ja: "Modal / Dialog / Bottom Sheet", en: "Modal / Dialog / Bottom Sheet" },
  summary: "割り込みの強さと、閉じ方・戻し方を部品ごとに決める。",
  tldr: {
    lead: "モーダルは作業を強制停止させる強い薬——割り込みコストに釣り合う場面だけ使う",
    body: "軽い選択はハーフシート、不可逆確認はダイアログ、独立タスクはフルスクリーン。Modal-on-Modal を避け、閉じたらトリガーへフォーカスを戻す。",
  },
  sharedPrinciples: [
    "完了通知を中央 dialog にしない（トーストへ逃がす）。",
    "ボトムシートにグラバーと閉じる手段を示す。",
    "破壊的操作のボタンは具体的動詞にする。",
    "同時オーバーレイは原則1階層まで。",
  ],
  termIds: [
    "modal-vs-non-modal",
    "scrim-backdrop",
    "detent-snap-point",
    "focus-trap",
    "light-dismiss",
  ],
  demos: [
    {
      id: "modal-overlay",
      title: "具体例：ダイアログ・シート・フルスクリーンの Before / After",
      caption:
        "3種のオーバーレイを切り替え、割り込み設計・inert・Escape とフォーカス復帰の差を比較できます。",
      file: "demos/ModalOverlayDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "何でも中央 dialog にすると作業文脈が消え、上部の閉じるは片手で届かない。モーダルを重ねると空間記憶が壊れ、曖昧な OK が誤操作を招く。",
    cognitiveOrStructural:
      "割り込みは注意資源を奪う。親指圏のシートと明確なスクリムは操作可能性を示し、フォーカストラップは迷子を防ぐ。",
    whyItSolves:
      "割り込み強度の使い分けはフロー寸断を減らし、具体的ラベルと単一階層は安全性と予測可能性を上げる。",
    practicalPrinciples:
      "Enum で sheet を1つにし、dirty 時は interactiveDismissDisabled。Web では inert と aria-hidden で背後を遮断する。",
  },
  engineering: {
    conclusion: "深度・フォーカス・Esc・グラバーは検知可能。モーダル要否の妥当性は人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "Modal-on-Modal",
        detect: "possible",
        autofix: "partial",
        tools: ["ルータ状態", "DOM 層走査"],
        notes: "単一 ActiveSheet Enum で抑止。",
      },
      {
        target: "Escape とフォーカス復帰",
        detect: "possible",
        autofix: "partial",
        tools: ["demo-contract", "Playwright"],
        notes: "APG dialog パターン。",
      },
      {
        target: "未保存時のライトディスミス",
        detect: "possible",
        autofix: "possible",
        tools: ["状態フラグ lint"],
        notes: "dirty なら dismiss 無効。",
      },
    ],
    rootCauses: [
      "インライン化できるかはフロー全体の判断。",
      "シート vs フルスクリーンはキーボード視認性が実機依存。",
      "コピーの明確さはUXライティング。",
    ],
    realisticApproach: "深度と a11y を CI で守り、割り込み要否はレビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe", "Playwright"],
      impossibleReason: "dialog vs inline は画面目的次第。",
      guardrails: ["inert + aria-modal。", "Escape で閉じる。"],
      codeExample: {
        language: "html",
        title: "ダイアログ属性",
        source: `<div role="dialog" aria-modal="true" aria-labelledby="title-id">`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "デテント比率は端末高さ依存。",
      guardrails: ["シートは下部配置。", "scrim opacity 0.32〜0.48。"],
      codeExample: {
        language: "css",
        title: "シートデテント",
        source: `.sheet-medium { min-height: 45%; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview"],
      impossibleReason: "フォーム長が sheet 適格かは体験判断。",
      guardrails: ["presentationDetents", "dragIndicator visible"],
      codeExample: {
        language: "swift",
        title: "単一 sheet",
        source: `.sheet(item: $activeSheet) { ... }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "ナビゲーション統合はアプリ構造依存。",
      guardrails: ["ModalBottomSheet 1枚", "AlertDialog は破壊的向け"],
      codeExample: {
        language: "kotlin",
        title: "Bottom sheet",
        source: `ModalBottomSheet(onDismissRequest = onDismiss) { ... }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["APG dialog パターン。", "フォーカストラップ。"],
      constraints: ["Tab が背後へ抜けない。", "dialog 乱用しない。"],
      interactions: ["Escape 閉じる。", "起動元へ focus return。"],
      detectionNotes: "demo-contract と axe dialog-name。",
      sourceIds: ["wai-aria-dialog-practices", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["ハーフシートで親指圏。", "トリガー disabled 禁止で inert 使用。"],
      constraints: ["showModal を phone-frame で乱用しない。", "重ね禁止。"],
      interactions: ["スクリムタップ（許可時）。", "グラバー示唆。"],
      detectionNotes: "390px でシート高さと scrim。",
      sourceIds: ["material-3-dialogs", "apple-hig-alerts"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["detents medium/large。", "interactiveDismissDisabled。"],
      constraints: ["Alert 乱用しない。", "sheet 同時1枚。"],
      interactions: ["下スワイプ dismiss。", "VoiceOver トラップ。"],
      detectionNotes: "presentation API の監査。",
      sourceIds: ["apple-hig-alerts", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Material sheet + dialog 役割分担。"],
      constraints: ["スタック深度。", "戻るで focus。"],
      interactions: ["ドラッグ dismiss。", "TalkBack dialog。"],
      detectionNotes: "semantics と sheetState。",
      sourceIds: ["material-3-dialogs", "material-3"],
    },
  },
  checklist: [
    "完了通知に中央 dialog を使っていないか。",
    "シートにグラバーと閉じる手段があり、未保存時だけ誤スワイプ防止があるか。",
    "ボタンが具体的動詞で Modal-on-Modal になっていないか。",
  ],
  relatedThemeIds: ["09", "41", "48", "17"],
  sourceIds: ["wai-aria-dialog-practices", "material-3-dialogs", "apple-hig-alerts"],
  designEngineering: {
    verdict: "デテント・スクリム・解除閾値・深度は式で定義できる。割り込み要否は人が決める。",
    summary:
      "detents 0.45/0.92 H、scrim 0.32〜0.48、dismiss 0.25H または 800pt/s、activeModalDepth <= 1。",
    formalizableShare: 0.85,
    definitions: [
      { term: "detent", meaning: "medium = max(240, 0.45H), large ≈ 0.92H。" },
      { term: "dismissThreshold", meaning: "dragDelta > 0.25·H_sheet または velocityY > 800。" },
      { term: "modalDepth", meaning: "同時表示オーバーレイは1（確認 dialog のみ例外）。" },
    ],
    codeExample: {
      language: "typescript",
      title: "シート解除判定",
      source: `export function shouldDismissSheet(dragDeltaY: number, velocityY: number, sheetHeight: number) {
  if (dragDeltaY <= 0) return false;
  return dragDeltaY > sheetHeight * 0.25 || velocityY > 800;
}`,
    },
    boundary: {
      computable: [
        "デテント比率",
        "スクリム不透明度帯",
        "下スワイプ閾値",
        "深度<=1",
        "同心角丸上限",
      ],
      tunable: ["medium 0.45 vs 0.5", "scrim 0.38", "角丸 20 vs 24"],
      humanJudgment: ["モーダルが本当に必要か", "ライトディスミス許可", "シート vs フルスクリーン"],
    },
    lanes: {
      ios: { notes: "presentationDetents + dragIndicator。", formula: "medium = 0.45·H" },
      android: { notes: "ModalBottomSheet 高さステート。", formula: "dismiss drag > 0.25·H" },
    },
  },
} satisfies CompleteTheme;
