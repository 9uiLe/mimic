import type { CompleteTheme } from "../../../schema/theme";

const MENU_CRAFT_TS = `export function cross(A: Pt, B: Pt, P: Pt): number {
  return (B.x - A.x) * (P.y - A.y) - (B.y - A.y) * (P.x - A.x);
}

export function inSafeTriangle(P: Pt, apex: Pt, subTop: Pt, subBottom: Pt): boolean {
  const d1 = cross(apex, subTop, P);
  const d2 = cross(subTop, subBottom, P);
  const d3 = cross(subBottom, apex, P);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}`;

export const theme = {
  id: "69",
  slug: "69-popover-menu-micro-craft",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "ポップオーバー・ドロップダウン・メニューの細部解剖",
    en: "Popover / Dropdown / Menu Micro-Craft",
  },
  summary:
    "Safe Triangle、衝突回避、出現起点、行の余白、キーボード、ポータル、外側クリック、モバイル代替など浮遊メニューの細部を仕上げる。",
  tldr: {
    lead: "テーマ60で選んだあとに残る、消え方・位置・開き方の仕上げ",
    body: "斜め移動は三角形で維持、端では flip/shift/矢印、トリガー角から非対称に開き、Esc でトリガーへ戻す。狭い画面はシートへ。",
  },
  sharedPrinciples: [
    "サブメニューへ斜め移動するときは apex とサブ手前辺の三角形を維持し、外では 200〜300ms 猶予。",
    "flip = spaceBelow < menuHeight && spaceAbove > spaceBelow；left = clamp；arrowX は角丸内にクランプ。",
    "transform-origin はトリガー接点、t_exit ≈ 0.6 × t_enter。",
    "危険操作は区切り線の下、Portal で overflow から外す。",
  ],
  termIds: [
    "safe-triangle-hover-intent",
    "menu-collision-flip-shift",
    "menu-transform-origin",
    "menu-optical-padding",
    "menu-typeahead-roving",
    "menu-portal-top-layer",
    "menu-outside-click",
    "menu-mobile-fallback",
  ],
  demos: [
    {
      id: "safe-triangle",
      title: "具体例① Safe Triangle（Hover Intent）",
      caption:
        "「移動」からサブメニューへ斜めに動かし、Before の即閉じと After の三角形維持を比べられます。",
      file: "demos/SafeTriangleDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "collision",
      title: "具体例② ビューポート衝突の Flip / Shift",
      caption: "トリガー位置をスライダーで動かし、見切れと反転・ずらし・矢印の差を確認できます。",
      file: "demos/CollisionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "origin-keyboard",
      title: "具体例③ 出現起点とキーボード操作",
      caption:
        "中央拡大とトリガー角起点、矢印・頭文字・Esc とフォーカス復帰を画面キーまたはキーボードで試せます。",
      file: "demos/OriginKeyboardDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "サブメニューが斜め移動で消える、画面端で見切れる、開閉が中央からフワッと出る、Tab が項目ごとに止まる。",
    cognitiveOrStructural:
      "浮遊層はトリガーの続きとして動き・位置・フォーカスが揃う必要がある。親の overflow は子の z-index を閉じ込める。",
    whyItSolves:
      "Safe Triangle・衝突解決・非対称出現・roving tabindex で意図した移動と操作が途切れない。",
    practicalPrinciples:
      "Floating UI / Anchor、typeahead、pointerdown dismiss、モバイルは Menu かシートへフォールバック。",
  },
  engineering: {
    conclusion:
      "はみ出し、閉じ時間比、フォーカス復帰、危険操作の分離の有無は検知可能。猶予時間と外側クリックの通過は部分検知。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "メニュー矩形がビューポート内",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright bounds"],
        notes: "flip/shift の適用可否は自動提案可能。",
      },
      {
        target: "t_exit < t_enter",
        detect: "possible",
        autofix: "possible",
        tools: ["CSS transition"],
        notes: "逆なら短縮可能。",
      },
      {
        target: "Esc 後トリガーへ focus",
        detect: "possible",
        autofix: "partial",
        tools: ["キーボード E2E"],
        notes: "複数トリガー画面は戻し先が要判断。",
      },
    ],
    rootCauses: [
      "Safe Triangle の待ち時間は動き方に依存する。",
      "外側クリックを背景へ通すかは背景操作の重さに依存する。",
    ],
    realisticApproach: "はみ出し・時間比・フォーカスを CI、意図と猶予は実操作レビュー。",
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
    "斜め移動でサブメニューが途中で閉じず、画面端でも見切れず矢印がトリガーを指しているか。",
    "トリガー側の角から開き、閉じる方が速く、overflow で切れていないか。",
    "矢印・頭文字で項目を移れ、Esc 後フォーカスがトリガーへ戻り、狭い画面で小さなドロップダウンのままになっていないか。",
  ],
  relatedThemeIds: ["60", "47", "57"],
  sourceIds: ["mdn-css-anchor-positioning", "floating-ui", "wai-aria-menu"],
  designEngineering: {
    verdict:
      "三角形の内外、flip/shift、矢印、開閉時間、フォーカス復帰は式と状態で固定できる。猶予と外側クリックの通過は人の判断。",
    summary:
      "inSafeTriangle(P)；flip；left = clamp；arrowX = clamp(triggerCenter − left)；t_exit < t_enter。",
    formalizableShare: 0.74,
    definitions: [
      { term: "cross", meaning: "点が辺のどちら側かを符号で返す外積。" },
      { term: "spaceBelow", meaning: "トリガー下端からビューポート下までの空き。" },
      { term: "t_enter / t_exit", meaning: "開く／閉じる transition 時間（ms）。" },
    ],
    codeExample: {
      language: "typescript",
      title: "Safe Triangle 判定",
      source: MENU_CRAFT_TS,
    },
    boundary: {
      computable: ["三角形内外", "flip/shift/arrow", "t_exit < t_enter", "Esc フォーカス先の有無"],
      tunable: ["閉じ猶予 200〜300ms", "外側 click の consume 有無"],
      humanJudgment: ["背景クリックを通すか", "モバイルでシートへ切り替えるか"],
    },
    lanes: {
      ios: { notes: "Menu / popover compact adaptation", formula: "システム配置を優先" },
      android: { notes: "DropdownMenu", formula: "標準衝突回避" },
    },
  },
} satisfies CompleteTheme;
