import type { CompleteTheme } from "../../../schema/theme";

const FOCUS_RING_TS = `/** フォーカスリング：背景とのコントラスト >= 3:1、最小輪郭面積 >= 64px² を目安にする */
export function focusRingMeetsContrast(
  ringLuminance: number,
  surfaceLuminance: number,
): boolean {
  const lighter = Math.max(ringLuminance, surfaceLuminance);
  const darker = Math.min(ringLuminance, surfaceLuminance);
  const contrast = (lighter + 0.05) / (darker + 0.05);
  return contrast >= 3;
}

export function focusRingMinArea(widthPx: number, outlinePx: number): number {
  const perimeter =
    2 * (widthPx + 44) + Math.PI * outlinePx;
  return perimeter * outlinePx;
}`;

const UNDO_STACK_TS = `export type CommandSnapshot<T> = { label: string; state: T };

export function pushUndo<T>(
  past: CommandSnapshot<T>[],
  current: T,
  maxDepth: number,
): CommandSnapshot<T>[] {
  const next = [...past, { label: "edit", state: structuredClone(current) }];
  return next.length > maxDepth ? next.slice(-maxDepth) : next;
}`;

export const theme = {
  id: "57",
  slug: "57-keyboard-focus-undo",
  status: "complete",
  category: "interaction-motion",
  title: {
    ja: "キーボード操作・フォーカス管理・Undo/Redo 設計",
    en: "Keyboard Navigation & Focus",
  },
  summary:
    "到達順、フォーカスの閉じ込めと復帰、取り消し可能な操作を設計する。Phase 12 では視覚クラフトと運用ガバナンスの前提として、キーボードと Undo を一体で扱います。",
  tldr: {
    lead: "確認より Undo。フォーカスは必ず見え、モーダルに閉じ、閉じたら元へ戻す",
    body: "outline 無効化は禁物。ロービング tabindex とフォーカストラップで Tab の意味を保ち、取り消せる破壊的操作は即実行＋コマンドスタックで戻す。不可逆操作だけ重い確認を残します。",
  },
  sharedPrinciples: [
    "キーボードだけで主要フローを完走でき、閉じたあと起動元へフォーカスが戻ること。",
    "ツールバー・セグメントはロービング tabindex（矢印）と Tab の役割分担を守ること。",
    "取り消せる削除・アーカイブは Undo-first。確認ダイアログの乱発で habituation を生まないこと。",
    "⌘K / Ctrl+K などショートカットは入力欄フォーカス中と衝突しないよう設計すること。",
  ],
  termIds: [
    "focus-visible-ring",
    "focus-trap-restoration",
    "roving-tabindex",
    "undo-first-operations",
    "command-history-stack",
    "command-palette-shortcuts",
  ],
  demos: [
    {
      id: "keyboard-focus-navigation",
      title: "具体例① フォーカスリング・トラップ・復帰とロービング tabindex",
      caption:
        "Before / After を切り替え、Tab シミュレーション・モーダル・←→・Esc でフォーカス挙動を比べられます。",
      file: "demos/FocusNavigationDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "keyboard-undo-command",
      title: "具体例② 確認モーダル vs 即実行＋Undo / Redo スタック",
      caption:
        "タスク削除の Before / After と、After の ⌘Z / Ctrl+Z・Ctrl+Shift+Z をデモ内で試せます。",
      file: "demos/UndoCommandDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "フォーカスが見えない・モーダルから抜ける・閉じたあと迷子になると、キーボード利用者が操作不能になります。毎回の確認は流れを止め、読まれない OK で事故を増やします。",
    cognitiveOrStructural:
      "Tab 順は DOM と tabindex の積み上げで決まり、確認は稀でないと注意が働きません。Undo は失敗コストを下げ、フローを維持したまま安全を確保します。",
    whyItSolves:
      ":focus-visible・inert・ロービング tabindex・コマンドスタックは標準パターンとして再利用でき、E2E で回帰を防げます。不可逆操作だけ確認を重くすれば、両立できます。",
    practicalPrinciples:
      "button 要素で操作可能にし、モーダルは trap + restore。削除は soft-delete か Undo トースト。Undo 深度と 1 単位の粒度を設計で固定する。",
  },
  engineering: {
    conclusion:
      "フォーカスリング欠落・div onClick・Tab トラップ破綻は機械検知できる。Undo 粒度とショートカット割当は人間が決める。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "outline: none の無条件指定",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "axe"],
        notes: "代替 :focus-visible スタイルなしの outline 無効化を CI で落とす。",
      },
      {
        target: "非インタラクティブ要素への click のみ",
        detect: "possible",
        autofix: "impossible",
        tools: ["eslint-plugin-jsx-a11y"],
        notes: "button / a に role とキーボードを揃える。",
      },
      {
        target: "モーダルの Tab トラップと Esc 復帰",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright", "document.activeElement"],
        notes: "開閉前後でトリガーと activeElement を照合。",
      },
      {
        target: "ロービング tabindex の矢印移動",
        detect: "possible",
        autofix: "impossible",
        tools: ["Playwright keydown"],
        notes: "toolbar / tablist の ArrowLeft/Right を E2E。",
      },
      {
        target: "取り消せる操作への Undo 提供",
        detect: "impossible",
        autofix: "impossible",
        tools: ["設計レビュー"],
        notes: "データ復元コストと法務影響で線引き。",
      },
      {
        target: "コマンドパレットのコマンド選定",
        detect: "impossible",
        autofix: "impossible",
        tools: ["パワーユーザーインタビュー"],
        notes: "頻度と発見性のトレードオフ。",
      },
    ],
    rootCauses: [
      "美観優先でフォーカスを消すと、支援技術とキーボードの両方が同時に壊れる。",
      "確認ダイアログの過剰使用はユーザーに反射クリックを学習させる。",
    ],
    realisticApproach:
      "Stylelint・jsx-a11y・Playwright Tab/Esc で技術要件を固定し、Undo 深度と不可逆フローはチェックリストでレビューする。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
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
    "Tab / Shift+Tab / Enter / Esc だけで主要フロー（モーダル含む）を完走でき、閉じたあと元のボタンへフォーカスが戻るか。",
    "日常的な削除に毎回確認を出さず、Undo トーストまたは soft-delete で設計できないか検討したか。",
    "ツールバー・タブでロービング tabindex（矢印）と Tab の役割が分離されているか。",
  ],
  relatedThemeIds: ["33", "47", "44", "19", "11"],
  sourceIds: [
    "wcag-focus-visible",
    "wcag-name-role-value",
    "nng-heuristics",
    "w3c-aria-practices-keyboard",
    "inclusive-components-roving-tabindex",
  ],
  designEngineering: {
    verdict:
      "フォーカスリングコントラスト・輪郭面積・Undo スタック深度は数式化できる。ショートカット設計と不可逆確認の線引きは人間判断。",
    summary:
      "focus contrast >= 3:1; ring area >= 64px²; undo depth D; state transition は past/future スタックで可逆。",
    formalizableShare: 0.75,
    definitions: [
      {
        term: "FOCUS_RING_CONTRAST",
        meaning: "リングと直下背景の L 比で (L1+0.05)/(L2+0.05) >= 3。",
      },
      { term: "UNDO_STACK_DEPTH", meaning: "past スタックの最大長 D。超過分は先頭から破棄。" },
      { term: "ROVING_TABINDEX", meaning: "アクティブ項目だけ tabindex=0、兄弟は -1。" },
    ],
    codeExample: {
      language: "typescript",
      title: "フォーカスリングと Undo スタック",
      source: `${FOCUS_RING_TS}\n\n${UNDO_STACK_TS}`,
    },
    boundary: {
      computable: [
        "focus-visible コントラスト >= 3:1",
        "フォーカスリング輪郭面積の下限",
        "Undo スタック深度 D",
        "ロービング tabindex の tabindex 割当",
      ],
      tunable: ["D の既定値（例 50）", "リング outline-offset 2px vs 3px"],
      humanJudgment: [
        "どの操作を 1 Undo 単位とするか",
        "アカウント削除など不可逆操作の確認重さ",
        "⌘K に載せるコマンド集合",
      ],
    },
    lanes: {
      "web-desktop": {
        notes: "キーボードのみ完走を Playwright で検証。",
        formula: "contrast(focusRing, surface) >= 3",
      },
      "web-mobile": {
        notes: "外付けキーボード＋ソフトキーボード併用時のフォーカス順。",
        formula: "minTouchTarget >= 44px",
      },
      ios: {
        notes: "UndoManager と keyboardShortcut の標準連携。",
        formula: "undoDepth <= D",
      },
      android: {
        notes: "Snackbar Action の表示時間と Undo 猶予。",
        formula: "undoDepth <= D",
      },
    },
  },
} satisfies CompleteTheme;
