import type { CompleteTheme } from "../../../schema/theme";

const LIST_CRAFT_TS = `export function insetLeft(padX: number, avatarWidth: number, gap: number): number {
  return padX + avatarWidth + gap;
}

export function showHeaderShadow(scrollTop: number): boolean {
  return scrollTop > 0;
}

export function showRightFade(scrollLeft: number, clientWidth: number, scrollWidth: number): boolean {
  return scrollLeft + clientWidth < scrollWidth - 1;
}

export const ROW_HEIGHT = 56;`;

export const theme = {
  id: "67",
  slug: "67-list-table-micro-craft",
  status: "complete",
  category: "components-craft",
  title: { ja: "リスト行・テーブルの細部解剖", en: "List Row & Table Micro-Craft" },
  summary:
    "インセット区切り線・数値桁揃え・スクロール連動の影・行末アクションの横ズレ防止・スケルトン高さなど、一覧の内側を仕上げる。",
  tldr: {
    lead: "テーマ46の次は、1行と1表の内側の静かな整い",
    body: "区切り線をテキスト開始位置から、金額は tabular-nums で右揃え、影は scrollTop>0 のときだけ。行末操作は幅予約＋opacity、スケルトンは 56px で実データと一致。",
  },
  sharedPrinciples: [
    "insetLeft = paddingX + avatarWidth + gap、最終行の線は消す。",
    "金額は右揃え + font-variant-numeric: tabular-nums、単位は弱調。",
    "showHeaderShadow = scrollTop > 0、右端フェードはまだ列があるときだけ。",
    "行末アクションは幅を予約し opacity で表示、スケルトン rowHeight = 実データ。",
  ],
  termIds: [
    "inset-divider",
    "tabular-numeric-column",
    "scroll-linked-header-shadow",
    "row-action-reservation",
    "row-tap-separation",
    "flex-min-width-zero",
    "skeleton-row-height-match",
    "zebra-stripe-when",
  ],
  demos: [
    {
      id: "list-craft-lab",
      title: "具体例① インセット区切り線と数値列",
      caption:
        "4つのトグルで区切り線・数値・ホバー・行末予約の Before/After 感を切り替えられます。",
      file: "demos/ListCraftLabDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "table-scroll",
      title: "具体例② Sticky ヘッダー影と右端フェード",
      caption: "表をスクロールし、先頭では影がなく scrollTop>0 で影が出る After を比較できます。",
      file: "demos/TableScrollDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "skeleton-height",
      title: "具体例③ スケルトン行と実データの高さ一致",
      caption:
        "読み込み中／実データの切替で、Before は行が伸び、After は 56px 固定のまま中身だけ入れ替わります。",
      file: "demos/SkeletonHeightDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "区切り線が左端まで伸び、桁が揃わず、ホバーで金額が動き、先頭から濃いヘッダー枠があり、スケルトンで一覧が跳ねる。",
    cognitiveOrStructural:
      "縦走査は左レールと桁の縦線が導線。横シフトは比較のたびに目の再定位を強いる。CLS は読もうとした位置をずらす。",
    whyItSolves:
      "インセットと tabular nums は走査を静かにし、領域予約と scroll-linked 影は状態の説明になり、高さ一致で跳ねを消す。",
    practicalPrinciples:
      "ListRow/Table 部品に insetLeft、reservedActionWidth、rowHeight トークンを持たせる。",
  },
  engineering: {
    conclusion:
      "inset・tabular・影条件・行末 x 座標・スケルトン高さ差は検知可能。縞要否は意味判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "インセット開始位置",
        detect: "possible",
        autofix: "partial",
        tools: ["座標差"],
        notes: "線の左端とテキスト左端",
      },
      {
        target: "scrollTop>0 でのみ影",
        detect: "possible",
        autofix: "possible",
        tools: ["スクロールテスト"],
        notes: "先頭で影があると失敗。",
      },
      {
        target: "ホバー前後の金額 x",
        detect: "possible",
        autofix: "partial",
        tools: ["bounding box"],
        notes: "Δx=0 を目標",
      },
    ],
    rootCauses: ["縞模様の要否は横読み距離と列数次第。", "2行省略か1行かは内容の重要度次第。"],
    realisticApproach: "寸法と影・ズレを CI、縞と省略行数はレビュー。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright scroll"],
      impossibleReason: "ゼブラの濃さは表の密度次第。",
      guardrails: ["position: sticky + scroll-linked shadow", "tabular-nums"],
      codeExample: {
        language: "css",
        title: "インセット区切り線",
        source: `.row + .row::before {
  content: "";
  position: absolute;
  left: 54px;
  right: 0;
  height: 1px;
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "ホバーなし環境では行末をスワイプか常時アイコンに置き換える判断が要る。",
      guardrails: ["min-height 44px", "min-width: 0 と ellipsis", "横スクロール端フェード"],
      codeExample: {
        language: "css",
        title: "省略",
        source: `.title { min-width: 0; overflow: hidden; text-overflow: ellipsis; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI List"],
      impossibleReason: "alignmentGuide の光学補正",
      guardrails: [".alignmentGuide(.listRowSeparatorLeading)", ".monospacedDigit()"],
      codeExample: {
        language: "swift",
        title: "区切り線の開始",
        source: `Text(title).alignmentGuide(.listRowSeparatorLeading) { d in d[.leading] }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "Divider start padding はリスト密度次第。",
      guardrails: ["swipeActions", "trailing アイコンは行タップと分離"],
      codeExample: {
        language: "kotlin",
        title: "行高一致",
        source: `SkeletonRow(Modifier.height(56.dp))`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["hover reveal は opacity", "sticky shadow"],
      constraints: ["桁列は flex-shrink:0"],
      interactions: ["行クリックと…は分離"],
      detectionNotes: "hover 前後 x 座標",
      sourceIds: ["mdn-font-variant-numeric"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["スワイプ行アクション", "触達44px"],
      constraints: ["横スクロールフェード"],
      interactions: ["行タップで詳細へ"],
      detectionNotes: "390px 溢れなし",
      sourceIds: ["wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["List インセット標準", "swipeActions"],
      constraints: ["contentShape(Rectangle())"],
      interactions: ["Menu は行タップと別操作"],
      detectionNotes: "separator leading",
      sourceIds: ["apple-hig-modality"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Divider start padding", "trailing 操作"],
      constraints: ["48dp ターゲット"],
      interactions: ["行クリックと trailing を別コンポーズ"],
      detectionNotes: "LazyColumn height",
      sourceIds: ["material-3"],
    },
  },
  checklist: [
    "区切り線はテキスト開始から、最終行に線がなく、金額は右揃え tabular-nums で桁が揃っているか。",
    "先頭ではヘッダー影がなくスクロール後のみ影が出て、行末アクションで金額が横移動していないか。",
    "行タップと右操作が分離され、スケルトン→実データで一覧高さが変わっていないか。",
  ],
  relatedThemeIds: ["46", "53", "56"],
  sourceIds: ["mdn-font-variant-numeric", "wcag-target-size-minimum"],
  designEngineering: {
    verdict: "insetLeft・影条件・rowHeight・min-width:0 は式化できる。縞の要否は人が決める。",
    summary:
      "insetLeft = padX+avatar+gap；showHeaderShadow = scrollTop>0；shift = loadedH − skeletonH。",
    formalizableShare: 0.75,
    definitions: [
      { term: "insetLeft", meaning: "区切り線の左端（px）。" },
      { term: "ROW_HEIGHT", meaning: "デモでの実データ／スケルトン共通行高（56px）。" },
    ],
    codeExample: { language: "typescript", title: "一覧クラフト式", source: LIST_CRAFT_TS },
    boundary: {
      computable: ["insetLeft", "scrollTop>0", "Δx on hover", "row height shift"],
      tunable: ["影の濃さ", "ゼブラの差"],
      humanJudgment: ["縞を使うか", "タイトル1行か2行か"],
    },
    lanes: {
      ios: { notes: "listRowSeparatorLeading", formula: "monospacedDigit" },
      android: { notes: "Divider padding", formula: "ROW_HEIGHT match" },
    },
  },
} satisfies CompleteTheme;
