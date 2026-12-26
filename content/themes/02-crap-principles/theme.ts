import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "02",
  slug: "02-crap-principles",
  status: "complete",
  category: "visual-brand",
  title: { ja: "近接・整列・反復・対比", en: "CRAP Principles" },
  summary:
    "画面の要素を「まとまり」「線」「繰り返し」「差」で整理する4つの基本原則。登録フォームを触りながら、それぞれが何を解決するのかを確かめます。",
  tldr: {
    lead: "関係のあるものは近づけ、揃えないものには理由を持たせる",
    body: "CRAP原則は、近接・整列・反復・対比の4つで画面を整理する基本ルールです。ユーザーが「どれとどれが仲間か」「どこから読み始めればいいか」を考えずに済むようになります。",
  },
  sharedPrinciples: [
    "グループの外側の余白は、内側の余白のおよそ2倍以上にする。",
    "画面内の整列線は少なく保ち、中央揃えと左揃えを同じ画面で混ぜない。",
    "違いは思い切ってつけ、わずかな差はミスに見えるので避ける。",
    "同じ役割の部品は、必ず同じコンポーネントから作る。",
  ],
  termIds: [
    "crap-principles",
    "proximity",
    "alignment",
    "repetition",
    "contrast-design",
    "law-of-proximity",
    "law-of-similarity",
  ],
  demos: [
    {
      id: "signup-form",
      title: "具体例① 登録フォーム（4原則を個別に切り替え）",
      caption: "After で4つの原則を1つずつオフにし、どの崩れを防いでいるかを体感できます。",
      file: "demos/SignupFormDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "settings-list",
      title: "具体例② 設定リスト（近接だけでグループが変わる）",
      caption: "項目の中身は同じで、間隔と見出しだけを変え、近接の強みを比べられます。",
      file: "demos/SettingsListDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ラベルがどの入力欄のものか迷う、ボタンの優先順位がわからない、画面ごとに部品の見た目が違う。要素は並んでいるのに関係が読み取れません。",
    cognitiveOrStructural:
      "ゲシュタルトの近接の法則と類同の法則により、人は近くにあるもの、似ているものを同じ仲間として無意識にまとめます。揃った線は視線の移動を滑らかにし、強い差は注意を引きます。",
    whyItSolves:
      "間隔・線・繰り返し・差を意図どおりに設計すると、ユーザーは読む前に構造を把握でき、枠線や背景色を足さずに整理できます。",
    practicalPrinciples:
      "グループの外側余白は内側の2倍以上にします。整列線は少なく保ち、同じ役割の部品は同じコンポーネントから作ります。",
  },
  engineering: {
    conclusion:
      "ずれや不統一の検知はかなり自動化できるが、「どの要素が仲間か」の判断は自動化できない。整列のずれ、余白のばらつき、同じ役割のスタイル差は座標から見つけられます。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "数pxの整列ずれ",
        detect: "possible",
        autofix: "partial",
        tools: ["レイアウト座標比較", "Playwright"],
        notes: "意図的なインデントまで直す危険あり。",
      },
      {
        target: "余白がスケール外の値",
        detect: "possible",
        autofix: "possible",
        tools: ["トークンLint", "spacing-check"],
        notes: "トークンへ丸め可能。",
      },
      {
        target: "同じ役割の部品のスタイル差",
        detect: "possible",
        autofix: "partial",
        tools: ["コンポーネント使用解析"],
        notes: "役割の同定が必要。",
      },
      {
        target: "グループ分けの意味的な正しさ",
        detect: "impossible",
        autofix: "impossible",
        tools: ["情報設計レビュー"],
        notes: "座標だけでは正しさは決まらない。",
      },
      {
        target: "対比が意図した強さか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["視覚レビュー"],
        notes: "画面全体のバランスで決まる。",
      },
    ],
    rootCauses: [
      "近接は距離ではなく関係で決まる。ラベルと入力欄の対応はコード構造に書かれていないことが多い。",
      "反復は「同じ役割か」が前提だが、役割は見た目からは決まらない。",
      "対比は1要素だけ強めると、別要素との優先順位が崩れる。",
    ],
    realisticApproach:
      "ラベルと入力欄を1つの部品にまとめ、内側と外側の余白をトークンで固定し、整列と反復をコンポーネント構造に埋め込む。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Stylelint", "Playwright", "spacing-check"],
      impossibleReason: "フォームの意味的グループは DOM の座標だけでは推測できない。",
      guardrails: [
        "フォームフィールドは label + control を1コンポーネントにまとめる。",
        "主ボタンと副ボタンの視覚的役割をクラスで固定する。",
      ],
      codeExample: {
        language: "html",
        title: "ラベルと入力を1ブロックにまとめる",
        source: `<div class="field" data-coupling="atom" data-inset="pair">
  <label for="email">メールアドレス</label>
  <input id="email" type="email" />
</div>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "spacing-check"],
      impossibleReason: "狭い幅での折り返し後も、どのラベルがどの欄かは文脈判断。",
      guardrails: [
        "タップ領域を損なわないよう、ラベルと欄の間隔は atom（4px）を守る。",
        "ボタン幅は整列を崩さず100%に揃えられる。",
      ],
      codeExample: {
        language: "css",
        title: "モバイルフォームの内外余白",
        source: `.field { display: flex; flex-direction: column; gap: var(--space-4); }
.form-stack { display: flex; flex-direction: column; gap: var(--space-16); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview", "XCUITest"],
      impossibleReason: "List と Form の見た目のグループが、データモデルと一致しないことがある。",
      guardrails: [
        "FormField で label と control の spacing を xs に固定する。",
        "Section 見出しで近接グループを明示する。",
      ],
      codeExample: {
        language: "swift",
        title: "FormField で近接を構造に埋め込む",
        source: `struct FormField<Content: View>: View {
  let label: String
  @ViewBuilder var content: Content
  var body: some View {
    VStack(alignment: .leading, spacing: 4) {
      Text(label).font(.caption).foregroundStyle(.secondary)
      content
    }
  }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Layout Inspector"],
      impossibleReason: "Row と Column の入れ子が、見た目のグループと一致しないことがある。",
      guardrails: [
        "TextField の label を Material の統合スロットで必ず付ける。",
        "同じ役割のカードは同じ shape と padding を共有する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose でフィールドの近接",
        source: `Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
  Text("メールアドレス", style = MaterialTheme.typography.labelSmall)
  OutlinedTextField(value = email, onValueChange = {})
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "広い画面でも整列の基準線は1〜2本に絞り、フォームは左揃えの reading-spine に乗せる。",
        "hover は補助。構造は初期表示の近接と反復だけで読めること。",
      ],
      constraints: [
        "マウスでは密なフォームでも誤クリックは少ないが、視線誘導はCRAPで担保する。",
        "テーブルとフォームを同じ画面で混ぜるときは axis を混在させない。",
      ],
      interactions: [
        "Tab 順はラベル→入力→次フィールドの近接構造と一致させる。",
        "主副ボタンは対比で区別し、キーボードフォーカスも視覚と揃える。",
      ],
      detectionNotes: "spacing-check と DOM スナップショットで余白トークンと整列を検査する。",
      sourceIds: ["nng-visual-hierarchy", "material-3-layout", "apple-hig-layout"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "縦積みフォームでは近接でラベルと欄を1塊にし、グループ間だけ広げる。",
        "ボタンは幅を揃え、整列を崩さない。",
      ],
      constraints: [
        "ソフトキーボードでビューポートが縮む。グループ見出しはスクロール後も意味が残ること。",
        "タッチでは密すぎる行より、近接の誤読のほうが問題になりやすい。",
      ],
      interactions: [
        "セグメントやチップの反復スタイルを一覧と揃える。",
        "破壊的操作は近接だけで隣に置かず、対比と距離の両方で分ける。",
      ],
      detectionNotes: "390px Playwright でフォームの gap と inset がトークンどおりか確認する。",
      sourceIds: ["material-3-layout", "wcag-reflow", "hoober-hold-mobile"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "List Section と Form の spacing を HIG に揃え、反復する行スタイルを統一する。",
        "chevron・Toggle など役割のシグニファイアを行タイプから自動付与する。",
      ],
      constraints: [
        "Dynamic Type でラベルと欄の近接が崩れないよう VStack spacing を固定トークンにする。",
        "Grouped List の角丸反復を画面間で揃える。",
      ],
      interactions: [
        "NavigationLink 行は同じ反復パターンで、readOnly 行とは整列だけでなくシェブロンで区別する。",
      ],
      detectionNotes: "SwiftUI Preview のスナップショットとアクセシビリティ階層を確認する。",
      sourceIds: ["apple-hig-layout", "apple-hig-typography"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material の ListItem・Card の padding を反復し、画面ごとに値を変えない。",
        "カラムグリッドに乗せた整列でカード列表を揃える。",
      ],
      constraints: [
        "ジェスチャーナビと下部バーに近接グループを押し込まない。",
        "Ripple のある行とない行で反復を壊さない。",
      ],
      interactions: ["Switch 行と navigation 行で同じ行高さと整列を反復する。"],
      detectionNotes: "Compose の Modifier.padding がトークン経由か Android Lint で確認する。",
      sourceIds: ["material-3", "material-3-layout", "android-compose-a11y"],
    },
  },
  checklist: [
    "各ラベルは、自分の入力欄よりも隣の入力欄に近くなっていないか。",
    "画面内の左端の線は何本あるか。理由のないずれや、中央揃えと左揃えの混在がないか。",
    "同じ役割の入力欄・ボタン・カードが、角丸・枠線・余白まで同じ見た目になっているか。",
  ],
  relatedThemeIds: ["01", "03", "04", "05"],
  sourceIds: [
    "nng-visual-hierarchy",
    "material-3-layout",
    "apple-hig-layout",
    "wcag-name-role-value",
  ],
} satisfies CompleteTheme;
