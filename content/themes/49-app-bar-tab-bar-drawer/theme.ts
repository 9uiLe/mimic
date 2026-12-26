import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "49",
  slug: "49-app-bar-tab-bar-drawer",
  status: "complete",
  category: "components-craft",
  title: { ja: "App Bar / Tab Bar / Drawer", en: "App Bar / Tab Bar / Drawer" },
  summary: "画面の骨格となるナビ部品を、到達頻度と階層で選ぶ。",
  tldr: {
    lead: "見えない機能は使われない",
    body: "主要3〜5機能は下部 Tab（ラベル必須）、App Bar 右上は最大2アクション。Drawer は主要機能の隠蔽場所にしない。Large Title はスクロールで inline へ折りたたむ。",
  },
  sharedPrinciples: [
    "タブは3〜5個・必ずラベル併記。",
    "右上アクションは2個まで。",
    "高頻度機能を Drawer に入れない。",
    "タブ幅は 64pt 以上を確保する。",
  ],
  termIds: [
    "navigation-chrome",
    "large-title-collapse",
    "bottom-tab-bar",
    "overflow-menu",
    "navigation-drawer",
  ],
  demos: [
    {
      id: "nav-chrome",
      title: "具体例：タブバーと App Bar の Before / After",
      caption:
        "6アイコンのみタブと overcrowded ヘッダーとの対比を、ラベル付き4タブと Large/Inline で比べられます。",
      file: "demos/NavChromeDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ハンバーガーに主要機能を入れると発見率が落ち、アイコンのみタブは推測コストが高い。6タブは誤タップを増やし、右上4ボタンはタイトルを圧迫する。",
    cognitiveOrStructural:
      "ナビは機能地図。常時見える Tab と明確なラベルは学習コストを下げ、親指圏の配置は到達性を上げる。",
    whyItSolves: "3〜5ラベル付きタブと2アクション上限は認知負荷と誤タップを同時に減らす。",
    practicalPrinciples:
      "TabItem に title を非オプショナル化し、toolbar secondary は Menu へ自動退避する。",
  },
  engineering: {
    conclusion: "タブ数・ラベル・右上数・高さは検知可能。IA分類は人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "タブ数 3〜5",
        detect: "possible",
        autofix: "partial",
        tools: ["配列長 lint"],
        notes: "6個以上で fail。",
      },
      {
        target: "空ラベルタブ",
        detect: "possible",
        autofix: "impossible",
        tools: ["型"],
        notes: "title 必須。",
      },
      {
        target: "trailing > 2",
        detect: "possible",
        autofix: "possible",
        tools: ["Toolbar ラッパー"],
        notes: "Menu 化。",
      },
    ],
    rootCauses: [
      "どの機能をトップへ昇格させるかは頻度データと目標。",
      "Drawer vs Tab はプロダクト構造。",
    ],
    realisticApproach: "制約を型で守り、IAはレビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["DOM"],
      impossibleReason: "Rail vs Tab は幅。",
      guardrails: ["Rail 768px+"],
      codeExample: {
        language: "typescript",
        title: "validate tabs",
        source: `if (tabCount < 3 || tabCount > 5) invalid();`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["390px"],
      impossibleReason: "IA。",
      guardrails: ["W_tab>=64"],
      codeExample: {
        language: "css",
        title: "Tab bar",
        source: `.tab { flex: 1; min-height: 49px; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Preview"],
      impossibleReason: "メンタルモデル。",
      guardrails: ["TabView 5上限"],
      codeExample: {
        language: "swift",
        title: "Tab",
        source: `Tab(title: "ホーム", systemImage: "house")`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose"],
      impossibleReason: "検索の位置。",
      guardrails: ["NavigationBar labels"],
      codeExample: { language: "kotlin", title: "Bar", source: `NavigationBar { ... }` },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: ["Navigation Rail。", "Overflow menu。"],
      constraints: ["キーボードフォーカス順。"],
      interactions: ["Tab キーでメニュー。"],
      detectionNotes: "trailing 数。",
      sourceIds: ["material-3-navigation-bar", "apple-hig-layout"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["Bottom tabs 3-5。", "ラベル必須。"],
      constraints: ["Drawer に主要不可。"],
      interactions: ["タブ再タップでルート。"],
      detectionNotes: "tab 幅計測。",
      sourceIds: ["material-3-navigation-bar", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["Large→inline。", "Toolbar 2上限。"],
      constraints: ["Dynamic Type。"],
      interactions: ["タブバー常時表示方針。"],
      detectionNotes: "Toolbar API。",
      sourceIds: ["apple-hig-layout", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["NavigationBar。", "ModalDrawer 低頻度。"],
      constraints: ["48dp。"],
      interactions: ["Ripple。", "Back stack。"],
      detectionNotes: "action 数。",
      sourceIds: ["material-3-navigation-bar", "material-3"],
    },
  },
  checklist: [
    "タブ3〜5・全ラベル・Active差があるか。",
    "右上アクション2以内か。",
    "主要機能が Drawer に隠れていないか。",
  ],
  relatedThemeIds: ["09", "17", "37", "48"],
  sourceIds: ["material-3-navigation-bar", "apple-hig-layout", "wcag-target-size-minimum"],
  designEngineering: {
    verdict: "タブ数・幅・高さ・折りたたみ閾値は式化できる。IAは人が決める。",
    summary: "3<=N<=5、W_tab=W/N>=64、H_tabBar=49+safe、trailing<=2、scrollY>44→inline。",
    formalizableShare: 0.85,
    definitions: [
      { term: "W_tab", meaning: "screenWidth / N_tabs。64未満なら invalid。" },
      { term: "trailingBudget", meaning: "右上は最大2、超過は overflow menu。" },
    ],
    codeExample: {
      language: "typescript",
      title: "computeNavigationChrome",
      source: `export function computeNavigationChrome(tabCount: number, screenWidth: number) {
  const tabWidth = screenWidth / Math.max(1, tabCount);
  const valid = tabCount >= 3 && tabCount <= 5 && tabWidth >= 64;
  return { valid, tabWidth };
}`,
    },
    boundary: {
      computable: ["タブ数", "最小幅", "tab bar 高さ", "trailing<=2", "large title 閾値"],
      tunable: ["64 vs 72pt 下限"],
      humanJudgment: ["トップ5機能の選定", "Drawer 要否", "検索をタブにするか"],
    },
    lanes: { ios: { notes: "Large Title 34→inline 17。", formula: "scrollY>44" } },
  },
} satisfies CompleteTheme;
