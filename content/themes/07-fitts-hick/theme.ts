import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "07",
  slug: "07-fitts-hick",
  status: "complete",
  phase: 2,
  title: { ja: "フィッツの法則・ヒックの法則", en: "Fitts & Hick" },
  summary:
    "ボタンの大きさと位置が「押しやすさ」を、選択肢の数が「決めやすさ」をどう左右するかを、2つの古典的な法則から理解します。タップして比べられるデモと、自動化できる範囲を整理します。",
  tldr: {
    lead: "よく押すものは大きく近くに、選択肢は一度に見せる数を絞る",
    body: "フィッツの法則は対象が小さく遠いほど到達時間が長くなる法則です。ヒックの法則は選択肢が増えるほど決定時間が長くなる法則です。どちらも操作時間を設計で減らせることを示します。",
  },
  sharedPrinciples: [
    "タップ領域は見た目と分け、最低44ptを確保する。",
    "主要な操作は親指が届く下部へ置く。",
    "選択肢は目的に沿って並べ替え、既定値やおすすめを示す。",
    "法則は目安であり、頻度の低い操作まで大きくしすぎない。",
  ],
  termIds: [
    "fitts-law",
    "hicks-law",
    "index-of-difficulty",
    "hit-target",
    "edge-target",
    "progressive-disclosure",
    "chunking",
  ],
  demos: [
    {
      id: "fitts-tap",
      title: "具体例① フィッツの法則（タップして比較）",
      caption: "注文確認画面でボタンサイズと配置の差をタップして確かめられます。",
      file: "demos/FittsTapDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "hick-choice",
      title: "具体例② ヒックの法則（選択肢の数）",
      caption: "12個並列の Before と3グループの After で決める迷いを比べられます。",
      file: "demos/HickChoiceDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "アイコンが小さい、ボタンが上の隅にある、選択肢がずらりと並ぶ。原因は説明しづらく放置されがちです。",
    cognitiveOrStructural:
      "目標が小さいほど運動修正が増え、選択肢を比べる処理も数に応じて遅くなります。",
    whyItSolves:
      "目標を大きく・近くし、選択肢を減らすか段階化すれば、感覚ではなく理由を持って改善できます。",
    practicalPrinciples:
      "共通モディファイアで最低44ptを保証し、グループ化で一度に比較する数を減らします。",
  },
  engineering: {
    conclusion:
      "大きさの下限は機械的に守れるが、配置と選択肢の分け方は判断が残る。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "タップ領域が44pt未満",
        detect: "possible",
        autofix: "possible",
        tools: ["Accessibility Inspector", "Compose UI Test"],
        notes: "contentShape で拡張可能。",
      },
      {
        target: "隣り合うタップ領域の間隔が狭い",
        detect: "possible",
        autofix: "partial",
        tools: ["フレーム計測"],
        notes: "8pt 未満で警告。",
      },
      {
        target: "主要ボタンが画面上部にある",
        detect: "partial",
        autofix: "impossible",
        tools: ["座標計測"],
        notes: "主要かどうかは判断が必要。",
      },
      {
        target: "グループ分けが目的に合うか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザー調査"],
        notes: "意味的な近さが必要。",
      },
    ],
    rootCauses: [
      "どのボタンが主要かはユーザー目的で決まる。",
      "カテゴリのまとめ方は知識と状況による。",
      "タップ領域拡大と選択肢削減はトレードオフを生む。",
    ],
    realisticApproach:
      "minimumHitTarget モディファイアで下限を保証し、UIテストでフレームを継続計測する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright", "axe target-size"],
      impossibleReason: "マウスでは距離の影響がタッチより小さく、主要操作の定義が変わる。",
      guardrails: [
        "pointer の細いアイコンは padding で 44px に拡張する。",
        "画面端のメニューバーはフィッツの edge 効果を活かす。",
      ],
      codeExample: {
        language: "css",
        title: "アイコンボタンのヒット領域",
        source: `.icon-btn { width: 44px; height: 44px; display: inline-grid; place-items: center; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px", "axe-core"],
      impossibleReason: "親指の届く範囲は持ち方で変わる。",
      guardrails: [
        "主 CTA は下部 sticky・横幅いっぱい。",
        "並列チップが12個を超えるなら段階的開示へ。",
      ],
      codeExample: {
        language: "css",
        title: "下部固定の主操作",
        source: `.bottom-cta { position: sticky; bottom: 0; padding: var(--space-16); }
.bottom-cta button { width: 100%; min-height: 52px; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["hitRegion audit", "XCUITest"],
      impossibleReason: "Reachability を前提に上部に置く慣習ある操作がある。",
      guardrails: [
        "minimumHitTarget(44) で当たり判定を拡張する。",
        "主要確定は safeAreaInset(edge: .bottom)。",
      ],
      codeExample: {
        language: "swift",
        title: "minimumHitTarget",
        source: `Button(action: close) { Image(systemName: "xmark") }
  .minimumHitTarget() // 44×44pt`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Android Lint"],
      impossibleReason: "ジェスチャーナビと FAB の位置は画面によって最適が変わる。",
      guardrails: [
        "48.dp 以上のタッチターゲットを Modifier.minimumInteractiveComponentSize で確保。",
        "BottomAppBar に主要操作を置く。",
      ],
      codeExample: {
        language: "kotlin",
        title: "48dp ターゲット",
        source: `IconButton(onClick = onClose, modifier = Modifier.size(48.dp)) { Icon(Icons.Default.Close, "閉じる") }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "マウスでは隅と端が届きやすい。頻繁操作は F-pattern に沿って近くに置く。",
        "小さなアイコンは padding で拡張する。",
      ],
      constraints: [
        "密集したツールバーは誤クリックを招く。",
      ],
      interactions: [
        "キーボードショートカットはヒックの負荷を下げるが、発見可能性も設計する。",
      ],
      detectionNotes: "bounding box と target-size ルール。",
      sourceIds: ["wcag-target-size-minimum", "nng-heuristics", "material-3-layout"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "主操作は下部・横幅いっぱいで edge target に近づける。",
        "カテゴリは3〜5のグループに chunk する。",
      ],
      constraints: [
        "キーボード表示時に下部 CTA が隠れないこと。",
      ],
      interactions: [
        "長い chip 群は progressive disclosure へ。",
      ],
      detectionNotes: "390px でボタン高さ・座標を継続計測。",
      sourceIds: ["hoober-hold-mobile", "wcag-target-size-minimum", "nng-heuristics"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "44pt ヒット領域と下部 primary バー。",
        "List の選択肢が多いときは Section で chunk。",
      ],
      constraints: [
        "上部戻るは慣習上 OK だが、主確定は下部へ。",
      ],
      interactions: [
        "確認ダイアログで破壊的操作をヒック負荷の高い選択から分離。",
      ],
      detectionNotes: "hitRegion とフレームテスト。",
      sourceIds: ["apple-hig-buttons", "apple-hig-layout", "hoober-hold-mobile"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "48dp ターゲットと BottomAppBar / FAB の役割分担。",
        "フィルタチップは横スクロールより段階開示を検討。",
      ],
      constraints: [
        "ナビゲーションバーと FAB が競合しない配置。",
      ],
      interactions: [
        "RadioGroup で選択肢を5±2に抑える設計を検討。",
      ],
      detectionNotes: "Compose bounds と spacedBy 8dp ルール。",
      sourceIds: ["android-a11y-apps", "material-3-fab", "wcag-target-size-minimum"],
    },
  },
  checklist: [
    "アイコンボタンや閉じるボタンのタップ領域が44×44pt以上あるか。見た目が小さくても当たり判定は広がっているか。",
    "主要な操作が親指の届く位置にあり、隣の破壊的操作と十分な間隔が空いているか。",
    "一度に見せる選択肢が多すぎないか。グループ化や既定値で、決めるまでの迷いを減らせないか。",
  ],
  relatedThemeIds: ["06", "09", "17", "08"],
  sourceIds: ["nng-heuristics", "wcag-target-size-minimum", "apple-hig-buttons", "material-3-fab"],
} satisfies CompleteTheme;