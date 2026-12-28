import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "07",
  slug: "07-fitts-hick",
  status: "complete",
  category: "interaction-motion",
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
    conclusion: "大きさの下限は機械的に守れるが、配置と選択肢の分け方は判断が残る。",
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
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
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
    "アイコンボタンや閉じるボタンのタップ領域が44×44pt以上あるか。見た目が小さくても当たり判定は広がっているか。",
    "主要な操作が親指の届く位置にあり、隣の破壊的操作と十分な間隔が空いているか。",
    "一度に見せる選択肢が多すぎないか。グループ化や既定値で、決めるまでの迷いを減らせないか。",
  ],
  relatedThemeIds: ["06", "09", "17", "08"],
  sourceIds: ["nng-heuristics", "wcag-target-size-minimum", "apple-hig-buttons", "material-3-fab"],
} satisfies CompleteTheme;
