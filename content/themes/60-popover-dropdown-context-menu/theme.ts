import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "60",
  slug: "60-popover-dropdown-context-menu",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "ポップオーバー・ドロップダウン・コンテキストメニューの設計",
    en: "Popover / Dropdown / Context Menu",
  },
  summary: "一時的な補助面、選択リスト、対象依存の操作メニューを取り違えない。",
  tldr: {
    lead: "浮遊メニューは「アンカーとの結びつき」「画面端での衝突回避」「危険操作の物理分離」で決まる",
    body: "操作一覧は Dropdown、対象の右クリック／長押しは Context Menu、自由な小画面は Popover。Flip & Clamp と破壊的操作の区切り線・赤トーンを必須にし、モバイルはボトムシートへ適応する。",
  },
  sharedPrinciples: [
    "使用頻度の低い副次操作は「⋯」メニューに畳み、主役情報への視線を守る。",
    "配置はアンカー基準で Flip & Clamp し、ビューポート外への見切れをゼロにする。",
    "破壊的操作は Divider で離し赤系トーン＋必要なら確認ステップを挟む。",
    "閉じたらトリガーへフォーカスを戻し、Esc と外側タップでライトディスミスする。",
  ],
  termIds: [
    "dropdown-action-menu",
    "context-menu-surface",
    "popover-floating-panel",
    "collision-flip-clamp",
    "menu-light-dismiss",
  ],
  demos: [
    {
      id: "popover-dropdown",
      title: "具体例：Popover / Dropdown の Before / After",
      caption:
        "トリガー位置と PC / モバイル適応を切り替え、見切れ回避・破壊的操作分離・ボトムシート化を比較できます。",
      file: "demos/PopoverDropdownDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "副次操作をすべて表に出すとボタンだらけになり、固定座標のメニューは画面端で見切れる。安全な操作と削除が隣接すると誤爆が起きる。",
    cognitiveOrStructural:
      "浮遊レイヤーはアンカーとの近接性で意味が決まる。衝突回避は幾何問題、破壊的操作の分離は視覚的グルーピングと距離で誤タップ率を下げる。",
    whyItSolves:
      "頻度の低い操作を畳み、配置計算でどの位置でも読めさせ、構造的な Divider と色で危険操作を識別可能にする。",
    practicalPrinciples:
      "Portal で最上位レイヤーへ描画、placePopover で Flip Y と Clamp X、H_item>=44（タッチ）、モバイルは Action Sheet。",
  },
  engineering: {
    conclusion:
      "はみ出し・クリッピング・区切り線欠落・Esc/フォーカス復帰は検知可能。操作の優先順位付けは人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "メニューがビューポート外へ見切れている",
        detect: "possible",
        autofix: "possible",
        tools: ["Playwright 四隅配置 E2E", "Floating UI"],
        notes: "boundingBox ⊂ viewport を検証し配置ライブラリで修正。",
      },
      {
        target: "親 overflow:hidden でメニューが切れている",
        detect: "possible",
        autofix: "possible",
        tools: ["DOM 層走査", "Portal"],
        notes: "Top layer へ逃がすことで構造的に解消できる。",
      },
      {
        target: "Destructive 直前に区切り線がない",
        detect: "possible",
        autofix: "possible",
        tools: ["Menu コンポーネント API"],
        notes: "destructiveGroup を分離すれば自動挿入できる。",
      },
      {
        target: "重要操作をメニューに隠しすぎていないか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["プロダクトレビュー"],
        notes: "利用頻度と主目的は機械には分からない。",
      },
    ],
    rootCauses: [
      "どの操作を表に出すかは利用データと IA が必要。",
      "項目数が多すぎるときの統合方法は文脈依存。",
    ],
    realisticApproach: "四隅 E2E と Portal・Divider を CI で守り、メニュー構成はレビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "Floating UI"],
      impossibleReason: "メニュー階層の情報設計は画面次第。",
      guardrails: ["Portal 描画", "矢印キー + Esc"],
      codeExample: {
        language: "typescript",
        title: "placePopover",
        source: `const x = Math.max(pad, Math.min(anchor.left, viewport.width - menu.width - pad));`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "640px 閾値の_sheet 切替は製品判断。",
      guardrails: ["狭幅は bottom sheet", "行 44px"],
      codeExample: {
        language: "css",
        title: "シート適応",
        source: `@media (max-width: 640px) { .action-menu { display: none; } .action-sheet { display: flex; } }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Menu Preview"],
      impossibleReason: "標準 Menu で足りるかは操作密度次第。",
      guardrails: ["Section + role destructive", "confirmationDialog"],
      codeExample: {
        language: "swift",
        title: "破壊的操作",
        source: `Button("削除", role: .destructive) { showDeleteSheet = true }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "ModalBottomSheet vs Dropdown は文脈依存。",
      guardrails: ["DropdownMenu + Divider", "48dp 行高"],
      codeExample: {
        language: "kotlin",
        title: "メニュー",
        source: `DropdownMenu(expanded = open, onDismissRequest = onDismiss) { … }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["Portal / Popover API。", "Floating UI で Flip & Clamp。"],
      constraints: ["overflow 親に切られない。", "Focus return 必須。"],
      interactions: ["右クリック context menu。", "Esc 閉じる。"],
      detectionNotes: "四隅トリガー E2E と role=menu。",
      sourceIds: ["wai-aria-menu-button", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["狭幅はボトムシート。", "44px 行。"],
      constraints: ["浮遊メニュー固執しない。", "削除は分離＋確認。"],
      interactions: ["外側タップで閉じる。", "シート内 44px 行。"],
      detectionNotes: "390px で sheet 変換とヒット領域。",
      sourceIds: ["material-3-menus", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["Menu / .popover は OS 衝突回避。"],
      constraints: ["ellipsis は 44pt contentShape。", "削除は confirmationDialog。"],
      interactions: ["長押し context。", "触覚フィードバック（標準）。"],
      detectionNotes: "destructive Section 分離の監査。",
      sourceIds: ["apple-hig", "material-3-menus"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["DropdownMenu と ModalBottomSheet 使い分け。"],
      constraints: ["TalkBack でメニュー先頭フォーカス。", "戻りでトリガーへ。"],
      interactions: ["タップで menu。", "破壊的行は色分け。"],
      detectionNotes: "semantics と viewport E2E。",
      sourceIds: ["material-3-menus", "android-compose-a11y"],
    },
  },
  checklist: [
    "右端・下端トリガーから開いてもメニューが見切れず自動反転・クランプされるか。",
    "削除など破壊的操作が安全な操作から区切り線で離され、赤系トーンと確認があるか。",
    "外側タップ・Esc で閉じ、モバイルでは 44pt 以上またはボトムシートに適応しているか。",
  ],
  relatedThemeIds: ["33", "41", "47", "50"],
  sourceIds: [
    "wai-aria-menu-button",
    "material-3-menus",
    "wcag-focus-visible",
    "wcag-target-size-minimum",
  ],
  designEngineering: {
    verdict:
      "Flip & Clamp・項目高さ・開閉状態機械・フォーカス復帰は100%設計可能。項目分類と文言は人が決める。",
    summary:
      "placeTop=(bottom+gap+H>H_vp-pad)&&top余地あり；x=clamp(anchor.left,pad,W-W_menu-pad)；H_item>=36/44；open→任意終了で closed+focus trigger。",
    formalizableShare: 0.92,
    definitions: [
      { term: "Flip Y", meaning: "下に収まらないときだけ上へ展開方向を反転する。" },
      { term: "Clamp X", meaning: "メニュー左端を pad..W_menu-pad に押し戻す。" },
      { term: "MenuPhase", meaning: "closed | open。終了イベントはすべて closed へ遷移。" },
    ],
    codeExample: {
      language: "typescript",
      title: "ビューポート衝突回避",
      source: `function placePopover(anchor: Rect, menu: Size, viewport: Size, gap = 6, pad = 8) {
  const fitsBottom = anchor.bottom + gap + menu.height <= viewport.height - pad;
  const fitsTop = anchor.top - gap - menu.height >= pad;
  const placement = !fitsBottom && fitsTop ? "top" : "bottom";
  const rawY = placement === "bottom" ? anchor.bottom + gap : anchor.top - gap - menu.height;
  const y = Math.max(pad, Math.min(rawY, viewport.height - menu.height - pad));
  const x = Math.max(pad, Math.min(anchor.left, viewport.width - menu.width - pad));
  return { x, y, placement };
}`,
    },
    boundary: {
      computable: [
        "垂直 Flip 条件",
        "水平 Clamp",
        "項目最小高さ",
        "Destructive 前 Divider",
        "フォーカス復帰",
      ],
      tunable: ["gap 6 vs 8", "640px sheet 閾値"],
      humanJudgment: ["メニューに隠す操作の選定", "項目数上限", "ライトディスミス許可"],
    },
    lanes: {
      "web-desktop": {
        notes: "Portal + Floating UI / Popover API。",
        formula: "x=clamp(anchor.left, pad, W-W_menu-pad)",
      },
      "web-mobile": {
        notes: "max-width で Action Sheet。",
        formula: "min-height: 44px",
      },
      ios: {
        notes: "Menu Section と confirmationDialog。",
        formula: "frame 44×44 contentShape",
      },
      android: {
        notes: "Dropdown vs ModalBottomSheet。",
        formula: "H_item >= 48dp",
      },
    },
  },
} satisfies CompleteTheme;
