import type { CompleteTheme } from "../../../schema/theme.ts";

export const theme = {
  id: "09",
  slug: "09-mobile-touch-thumb-zone",
  titleJa: "モバイルのタッチ設計と親指ゾーン",
  titleEn: "Mobile Touch & Thumb Zone",
  phase: 2,
  status: "complete",
  summary:
    "スマートフォンを片手で持ったとき、親指がどこまで楽に届くかを理解し、ボタンの配置に活かす。",
  tldr: {
    lead: "よく使う操作と主要な操作は、親指が自然に届く範囲に置く",
    body: "親指ゾーンは、片手持ちのときに親指が「自然に届く」「伸ばせば届く」「持ち替えが必要」な範囲を分けた考え方です。頻繁に使う操作ほど、自然に届く範囲へ置きます。",
  },
  glossaryIds: [
    "thumb-zone",
    "reachability",
    "bottom-sheet",
    "sticky-cta",
    "fat-finger",
    "touch-target",
  ],
  demos: [
    {
      id: "thumb-heatmap",
      title: "親指ゾーンのヒートマップ",
      description: "持つ手とゾーンを切り替え、到達しやすさの模式図を確認する。",
    },
    {
      id: "thumb-placement",
      title: "上部の隅 vs 下部バー",
      description:
        "メモ編集画面で Before / After を切り替え、ボタンをタップして位置の差を確かめる。",
    },
  ],
  problem:
    "PC の画面では右上のボタンもマウスで簡単に押せます。その感覚のままモバイルに持ち込むと、保存や完了のような頻繁な操作が画面上部の隅に置かれ、持ち替えや両手操作が必要になります。",
  mechanism:
    "片手持ちでは、親指の付け根を支点にして弧を描くように動きます。支点から遠い上端や反対側の隅は、関節を大きく伸ばすか持ち方を変えないと届きません。持ち替えのたびに落下リスクや操作の中断が生まれます。",
  whyItWorks:
    "頻繁に使う操作を自然に届く範囲へ置けば持ち替えが減り、操作が速く安定します。誤って押してほしくない破壊的操作を、意図して開くシートの中に置けば誤タップを減らせます。",
  principles: [
    "主要アクションは画面下部に置き、左右どちらの手でも届く中央寄りを意識する。",
    "上部のナビゲーションバーは、戻る・タイトルなど頻度の低い操作や情報に使う。",
    "破壊的操作は主要ボタンの隣に置かず、確認を挟む。",
    "画面下部はホームインジケータやキーボードと重なるため、セーフエリアを確保する。",
  ],
  engineering: {
    conclusion:
      "位置とサイズは測れるが、「その操作がそこに置くべきか」は機械には決められない。ボタンの座標、サイズ、セーフエリアとの重なりは自動検査できるが、利用頻度や持ち方の多様性まではレイアウト情報だけでは判断できない。",
    checks: [
      {
        target: "タップ領域が下限未満",
        detect: "possible",
        autofix: "partial",
        means: "axe-core target-size / Accessibility Audit / Compose UI Test",
      },
      {
        target: "ボタンがセーフエリアやキーボードと重なる",
        detect: "possible",
        autofix: "partial",
        means: "レイアウトフレームとセーフエリアの比較",
      },
      {
        target: "主要ボタンが画面上半分にある",
        detect: "partial",
        autofix: "impossible",
        means: "座標の計測＋主要かどうかの判断",
      },
      {
        target: "実際の持ち方での到達しやすさ",
        detect: "impossible",
        autofix: "impossible",
        means: "実機での観察・ユーザビリティテスト",
      },
    ],
    rootCauses: [
      "持ち方が一定でない：片手・両手・横向き・タブレット・ペン入力など、1つの親指ゾーンを正解として固定できない。",
      "頻度と重大さは文脈依存：上部にあってもめったに使わない設定なら問題にならず、下部でも破壊的操作が主要ボタンの隣なら危険になる。",
      "プラットフォームの慣習：iOS では戻るが上部バーにあるのが標準で、機械的に下部へ移すと学習済みの場所と食い違う。",
      "自動移動の副作用：ボタンを下部へ集めると表示領域が狭くなり、キーボードやホームインジケータと衝突することがある。",
    ],
    solution:
      "主要操作をセーフエリアを避けて画面下部へ固定し、破壊的操作は意図して開くシートや確認ダイアログの後にだけ現れるようにする。",
  },
  platforms: {
    "web-desktop": {
      applicability: "not-applicable",
      role: "n/a",
      notApplicableReason:
        "Web PC はマウスとキーボードが主入力であり、片手持ちの親指到達範囲という身体制約が主題にならない。ポインタの最小ターゲットはテーマ17のアクセシビリティで扱う。",
    },
    "web-mobile": {
      applicability: "applicable",
      role: "core",
      principles: [
        "保存・完了など頻度の高い操作は画面下部の sticky バーへ置く。",
        "削除はオーバーフローメニューかシートの中へ移し、主要ボタンの隣に置かない。",
      ],
      constraints: [
        "タップ領域は WCAG 2.5.8 の 24 CSS px を下限とし、主要操作は 44 CSS px 前後を推奨する。",
        "position:fixed の下部バーは env(safe-area-inset-bottom) とキーボード表示を考慮する。",
      ],
      interactions: [
        "hover でしか出ない操作は置かない。",
        "ブラウザの戻るは残し、画面内の破壊的操作と戻るを同じ隅に密集させない。",
      ],
      detection: {
        detect: "partial",
        autofix: "partial",
        tools: ["axe-core target-size", "Playwright boundingBox"],
        notes: "サイズと座標は測れる。その操作が主要かどうかは人が決める。",
      },
      guardrails: [
        "主要 CTA は下部 sticky、破壊的操作は確認付きの二次面に置く。",
        "ヒット領域が 24 CSS px 未満の操作を残さない。",
      ],
      codeExample: {
        language: "css",
        title: "下部固定バーとセーフエリア",
        code: `.editor-actions {
  position: sticky;
  bottom: 0;
  display: flex;
  gap: 0.5rem;
  padding: 0.5rem 1rem calc(0.5rem + env(safe-area-inset-bottom));
}
.editor-actions .save { flex: 1; min-height: 44px; }`,
      },
    },
    ios: {
      applicability: "applicable",
      role: "core",
      principles: [
        "主要操作は safeAreaInset(edge: .bottom) でホームインジケータを避けて固定する。",
        "削除は confirmationDialog と role: .destructive で、意図した操作の後に出す。",
      ],
      constraints: [
        "タップ領域は 44×44 pt 以上。",
        "戻るは上部の標準ナビに残し、保存と削除を左右の隅に分けて置かない。",
      ],
      interactions: [
        "エッジスワイプの戻ると、左上の破壊的操作を共存させない。",
        "Reachability に頼らず、最初から下部へ主要操作を置く。",
      ],
      detection: {
        detect: "partial",
        autofix: "partial",
        tools: ["performAccessibilityAudit(.hitRegion)", "XCUITest", "SwiftLint"],
        notes: "ヒット領域とセーフエリア重なりは検知できる。頻度の妥当性は判断できない。",
      },
      guardrails: [
        "主要ボタンの minHeight は 44 以上。",
        "破壊的操作はシートかアラートの中に閉じる。",
      ],
      codeExample: {
        language: "swift",
        title: "下部バーと確認付き削除",
        code: `ScrollView { MemoContent() }
  .safeAreaInset(edge: .bottom) {
    HStack {
      Button("その他") { showsActions = true }
        .frame(minHeight: 48)
      Button("保存", action: save)
        .buttonStyle(.borderedProminent)
        .frame(maxWidth: .infinity, minHeight: 48)
    }
    .padding()
    .background(.bar)
  }
  .confirmationDialog("メモの操作", isPresented: $showsActions) {
    Button("このメモを削除", role: .destructive) { confirmsDelete = true }
  }`,
      },
    },
    android: {
      applicability: "applicable",
      role: "core",
      principles: [
        "主要操作は Bottom App Bar か画面下部の Filled Button に置く。",
        "破壊的操作は Modal Bottom Sheet かダイアログへ移す。",
      ],
      constraints: [
        "タップ領域は 48×48 dp 以上。",
        "システムジェスチャー領域（画面端）に重要な操作を重ねない。",
      ],
      interactions: [
        "Predictive Back を下部バーの独自ジェスチャーで奪わない。",
        "FAB と下部の保存ボタンが同時に主要操作を主張しない。",
      ],
      detection: {
        detect: "partial",
        autofix: "partial",
        tools: ["Compose UI Test", "Accessibility Scanner", "Android Lint"],
        notes: "48dp 未満は検知できる。親指ゾーン上の妥当な配置は人が見る。",
      },
      guardrails: [
        "Modifier.sizeIn(minWidth = 48.dp, minHeight = 48.dp) をカスタム操作に付ける。",
        "削除は確認ダイアログを通す。",
      ],
      codeExample: {
        language: "kotlin",
        title: "下部アクションと確認ダイアログ",
        code: `Scaffold(
  bottomBar = {
    BottomAppBar {
      TextButton(onClick = { showSheet = true }) { Text("その他") }
      Button(onClick = onSave, modifier = Modifier.weight(1f).heightIn(min = 48.dp)) {
        Text("保存")
      }
    }
  }
) { padding -> MemoContent(Modifier.padding(padding)) }

if (confirmDelete) {
  AlertDialog(
    onDismissRequest = { confirmDelete = false },
    confirmButton = { TextButton(onClick = onDelete) { Text("削除") } },
    dismissButton = { TextButton(onClick = { confirmDelete = false }) { Text("キャンセル") } },
    title = { Text("このメモを削除しますか？") },
  )
}`,
      },
    },
  },
  checklist: [
    "保存・完了・次へなど、頻繁に使う主要操作が画面下部の親指が届く範囲にあるか。",
    "削除などの破壊的操作が、主要操作のすぐ隣や誤タップしやすい位置に置かれていないか。",
    "下部のボタンがホームインジケータやキーボードと重なっていないか。",
  ],
  relatedThemeIds: ["07", "17", "18"],
  sourceIds: ["hoober-hold", "wcag-target-size", "apple-hig-layout", "android-a11y"],
} as const satisfies CompleteTheme;
