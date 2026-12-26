import type { CompleteTheme } from "../../../schema/theme";

const TAB_CRAFT_TS = `export function pillTranslate(index: number, inset = 10): string {
  return \`translateX(calc(\${index} * 25% + \${inset}px))\`;
}

export function scrollCenterTarget(tabLeft: number, tabWidth: number, containerWidth: number): number {
  const raw = tabLeft + tabWidth / 2 - containerWidth / 2;
  return Math.max(0, raw);
}`;

export const theme = {
  id: "70",
  slug: "70-tabs-accordion-stepper-micro-craft",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "タブ・アコーディオン・ステッパーの細部解剖",
    en: "Tabs / Accordion / Stepper Micro-Craft",
  },
  summary:
    "太字幅予約、滑る下線、端フェードと中央寄せ、grid 開閉、シェブロン、ステッパー光学揃え、キーボード、スクロール保持の細部を仕上げる。",
  tldr: {
    lead: "テーマ59の使い分けの、切り替え一瞬の仕上げ",
    body: "ゴースト太字で幅固定、下線は1本で滑る、0fr→1fr 開閉、横タブは端フェード＋中央寄せ、ステッパーは線を丸の中心へ。",
  },
  sharedPrinciples: [
    "タブラベルは太字ゴーストで width(label,700) を常時確保。",
    "下線は translateX + scaleX、grid-template-rows: 0fr → 1fr で高さ auto 相当の開閉。",
    "fadeRight = scrollLeft + clientWidth < scrollWidth − 2；targetScroll = tabCenter − container/2。",
    "シェブロンは行全体ボタンで 44px、transform-origin 50% 50% で 180°。",
  ],
  termIds: [
    "tab-weight-shift-ghost",
    "sliding-tab-indicator",
    "scroll-tab-edge-fade",
    "accordion-grid-rows",
    "chevron-optical-rotation",
    "stepper-connector-align",
    "tab-keyboard-activation",
    "accordion-scroll-anchor",
  ],
  demos: [
    {
      id: "weight-shift",
      title: "具体例① Bold化による横ズレと滑る下線",
      caption: "太字だけの Before と、ゴースト幅＋インジケータの After を上下で比較できます。",
      file: "demos/WeightShiftDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "accordion",
      title: "具体例② アコーディオンの滑らかな開閉",
      caption: "display / max-height の Before と、0fr→1fr＋シェブロン回転の After を試せます。",
      file: "demos/AccordionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "scroll-tabs",
      title: "具体例③ 横スクロールタブのフェードと中央寄せ",
      caption: "10個のタブで端フェードと自動センタリングをトグルしながら比較できます。",
      file: "demos/ScrollTabsDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "選択で隣が動く、開閉がカクつく、横タブの続きに気づけない、シェブロンが小さくて押せない。",
    cognitiveOrStructural: "切り替え部品は同じ形が並ぶため、1px のズレと瞬間切替が雑に見える。",
    whyItSolves:
      "幅予約と transform のみの動き、内包高さに合わせた grid 開閉、端の手がかりで安定感が出る。",
    practicalPrinciples:
      "ゴースト CSS、単一下線、mask-image、0fr/1fr、行全体 disclosure、scroll 補正。",
  },
  engineering: {
    conclusion:
      "タブ left の揺れ、下線の本数、44px、grid 開閉、scrollIntoView は検知可能。自然な速度は部分検知。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "選択前後のタブ left 差分 0",
        detect: "possible",
        autofix: "possible",
        tools: ["Playwright layout"],
        notes: "ゴースト CSS を適用。",
      },
      {
        target: "アコーディオンが display のみ切替",
        detect: "possible",
        autofix: "partial",
        tools: ["transition 検査"],
        notes: "grid パネルへ置換提案。",
      },
      {
        target: "選択タブがスクロール枠内に見える",
        detect: "possible",
        autofix: "possible",
        tools: ["scrollLeft 計測"],
        notes: "中央寄せまたは scrollIntoView。",
      },
    ],
    rootCauses: [
      "自動 vs 手動アクティベーションは読み込み重量次第。",
      "フェード幅はラベル長次第。",
    ],
    realisticApproach: "幅・位置・キーボードを CI、アニメ気持ちよさはレビュー。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "axe"],
      impossibleReason: "下線速度の心地よさは知覚。",
      guardrails: [
        ".tab-label::after { font-weight: 700; height: 0; }",
        "grid-template-rows 0fr/1fr",
      ],
      codeExample: {
        language: "css",
        title: "ゴースト幅予約",
        source: `.tab-label::after {
  content: attr(data-label);
  font-weight: 700;
  height: 0;
  overflow: hidden;
  visibility: hidden;
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["390px Playwright"],
      impossibleReason: "慣性スクロール中の開閉補正は端末差。",
      guardrails: ["mask-image edge fade", "scrollLeft centering"],
      codeExample: {
        language: "css",
        title: "端フェード",
        source: `mask-image: linear-gradient(to right, transparent, black 32px);`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview"],
      impossibleReason: "matchedGeometry の速さはコンテンツ次第。",
      guardrails: ["matchedGeometryEffect underline", "DisclosureGroup"],
      codeExample: {
        language: "swift",
        title: "滑る下線",
        source: `Capsule().matchedGeometryEffect(id: "line", in: ns)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose"],
      impossibleReason: "手順ステッパーは独自実装が多い。",
      guardrails: ["ScrollableTabRow", "animateContentSize"],
      codeExample: {
        language: "kotlin",
        title: "TabRow",
        source: `TabRow(selectedTabIndex = idx) { }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["ゴースト太字", "単一下線", "roving tabindex"],
      constraints: ["prefers-reduced-motion"],
      interactions: ["矢印でタブ移動"],
      detectionNotes: "選択前後 outerWidth。",
      sourceIds: ["mdn-grid-template-rows"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["端フェード", "中央寄せ", "行全体 disclosure"],
      constraints: ["44px 行"],
      interactions: ["横スクロールタブ"],
      detectionNotes: "続きあり mask の有無。",
      sourceIds: ["mdn-grid-template-rows"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["matchedGeometryEffect", "DisclosureGroup"],
      constraints: ["reduceMotion"],
      interactions: ["ScrollViewReader center"],
      detectionNotes: "標準シェブロン利用。",
      sourceIds: ["mdn-grid-template-rows"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["TabRow インジケータ", "animateContentSize"],
      constraints: ["TalkBack"],
      interactions: ["方向キー"],
      detectionNotes: "ステッパー線の y 揃え。",
      sourceIds: ["mdn-grid-template-rows"],
    },
  },
  checklist: [
    "タブ切替で隣が横に動かず、下線が1本のまま滑るか。横スクロールは続き側フェードと中央寄せがあるか。",
    "アコーディオンは中身の高さに沿って開閉し、行全体が押せてシェブロンが回るか。",
    "キーボードは roving tabindex、ステッパーは丸中心に線が揃い、狭い画面で進捗バーに縮退できるか。",
  ],
  relatedThemeIds: ["59", "57", "06"],
  sourceIds: ["mdn-grid-template-rows", "mdn-css-overflow", "wai-aria-tabs"],
  designEngineering: {
    verdict:
      "幅・scroll 座標・grid 行・線の y は式化できる。太字を使うか自動アクティベーションかは判断。",
    summary:
      "translateX = tabLeft + inset；targetScroll = tabCenter − container/2；grid-rows 0fr→1fr。",
    formalizableShare: 0.76,
    definitions: [
      { term: "inset", meaning: "下線の左右余白（px）。" },
      { term: "tabCenter", meaning: "タブ左端 + 幅の半分。" },
    ],
    codeExample: { language: "typescript", title: "中央寄せスクロール", source: TAB_CRAFT_TS },
    boundary: {
      computable: ["ゴースト幅", "scroll 中央", "0fr/1fr", "lineTop = diameter/2 − thickness/2"],
      tunable: ["フェード 24〜32px", "開閉 280ms"],
      humanJudgment: ["自動 vs 手動アクティベーション", "ステッパー縮退タイミング"],
    },
    lanes: { ios: { notes: "matchedGeometryEffect", formula: "underline id 共有" } },
  },
} satisfies CompleteTheme;
