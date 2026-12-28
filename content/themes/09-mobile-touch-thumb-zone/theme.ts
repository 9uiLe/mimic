import type { CompleteTheme } from "../../../schema/theme";

const desktopNa =
  "Web PC はマウスとキーボードが主入力で、片手持ちの親指到達範囲という身体制約が主題にならない。hover と広い画面での配置はテーマ01や07で扱う。";

export const theme = {
  id: "09",
  slug: "09-mobile-touch-thumb-zone",
  status: "complete",
  category: "interaction-motion",
  title: { ja: "モバイルのタッチ設計と親指ゾーン", en: "Mobile Touch & Thumb Zone" },
  summary:
    "スマートフォンを片手で持ったとき、親指がどこまで楽に届くかを「親指ゾーン」で理解し、ボタンの配置に活かす方法を学びます。",
  tldr: {
    lead: "よく使う操作と主要な操作は、親指が自然に届く範囲に置く",
    body: "スマートフォンは片手で持って親指だけで操作されることが多い一方、画面は年々大きくなっています。頻繁に使う操作ほど、自然に届く範囲へ置きます。",
  },
  sharedPrinciples: [
    "主要アクションは画面下部の、左右どちらの手でも届く中央寄りに置く。",
    "破壊的操作は主要ボタンの隣に置かず、意図して開く面と確認を挟む。",
    "下部の操作はホームインジケータ、ジェスチャーバー、キーボードと重ねない。",
  ],
  termIds: [
    "thumb-zone",
    "natural-zone",
    "stretch-zone",
    "hard-zone",
    "reachability",
    "bottom-sheet",
    "sticky-bottom-cta",
    "fat-finger",
    "target-size",
    "safe-area",
  ],
  demos: [
    {
      id: "thumb-heatmap",
      title: "具体例① 親指ゾーンのヒートマップ",
      caption: "持つ手と強調ゾーンを切り替え、到達しやすさの模式図を確認できます。",
      file: "demos/ThumbZoneDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "placement",
      title: "具体例② 上部の隅 vs 下部バー（触って比較）",
      caption: "Before と After を切り替え、ボタンをタップして位置の違いを確かめられます。",
      file: "demos/PlacementDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "PC の感覚のまま、保存や完了のような頻繁な操作を画面上部の隅に置くと、ユーザーは端末を持ち替えたり両手を使ったりします。",
    cognitiveOrStructural:
      "片手持ちでは親指の付け根を支点に弧を描いて動きます。支点から遠い上端や反対側の隅は、関節を伸ばすか持ち方を変えないと届きません。",
    whyItSolves:
      "頻繁な操作を自然に届く範囲へ置けば持ち替えが減ります。誤って押してほしくない操作を届きにくい場所やシートの中へ置けば、誤タップも減ります。",
    practicalPrinciples:
      "主要アクションは下部中央寄り、上部バーは戻るやタイトルなど頻度の低い操作に使います。破壊的操作は確認を挟み、セーフエリアを確保します。",
  },
  engineering: {
    conclusion:
      "位置とサイズは測れるが、「その操作がそこに置くべきか」は機械には決められない。利用頻度、誤操作の重大さ、持ち方の多様性はレイアウト情報だけでは判断できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "タップ領域が基準未満",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core target-size", "Accessibility Audit", "Compose UI Test"],
        notes: "寸法は測れる。",
      },
      {
        target: "セーフエリアやキーボードとの重なり",
        detect: "possible",
        autofix: "partial",
        tools: ["レイアウトフレーム比較"],
        notes: "重なりは測れるが、装飾の端伸ばしは意図的なこともある。",
      },
      {
        target: "主要ボタンが画面上半分にある",
        detect: "partial",
        autofix: "impossible",
        tools: ["座標計測"],
        notes: "位置は測れるが、主要かどうかは判断が必要。",
      },
      {
        target: "破壊的操作が主要操作の隣にある",
        detect: "partial",
        autofix: "impossible",
        tools: ["destructive role と距離"],
        notes: "role があれば距離は測れる。",
      },
      {
        target: "実際の持ち方での到達しやすさ",
        detect: "impossible",
        autofix: "impossible",
        tools: ["実機観察", "ユーザビリティテスト"],
        notes: "持ち方は状況で変わる。",
      },
    ],
    rootCauses: [
      "持ち方が一定でない。片手・両手・横向き・タブレット・ペン入力で正解が変わる。",
      "頻度と重大さは文脈依存。上部でも稀な設定なら問題にならない。",
      "プラットフォーム慣習がある。iOS の戻るは上部バーが標準。",
      "自動で下部へ集めると、表示領域が狭くなりキーボードと衝突することがある。",
    ],
    realisticApproach:
      "主要操作をセーフエリア内の下部に固定し、破壊的操作は意図して開くシートと確認ダイアログの後にだけ出す。",
  },
  lanes: {
    "web-desktop": { status: "not-applicable", reason: desktopNa },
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
    "保存・完了・次へなど、頻繁に使う主要操作が画面下部の親指が届く範囲にあるか。",
    "削除などの破壊的操作が、主要操作のすぐ隣や誤タップしやすい位置に置かれていないか。",
    "下部のボタンがホームインジケータやキーボードと重なっていないか。",
  ],
  relatedThemeIds: ["07", "17", "18", "37"],
  sourceIds: [
    "hoober-hold-mobile",
    "wcag-target-size-minimum",
    "apple-hig-buttons",
    "android-a11y-apps",
  ],
} satisfies CompleteTheme;
