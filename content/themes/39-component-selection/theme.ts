import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "39",
  slug: "39-component-selection",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "コンポーネントの選択基準",
    en: "Component Selection Criteria",
  },
  summary:
    "目的・頻度・制約から、スイッチ・ラジオ・ピッカー・シートなど「選ぶ」部品を理由付きで決める方法を学びます。",
  tldr: {
    lead: "コントロールは見た目の好みではなく、「いつ反映されるか」「いくつ選べるか」「選択肢がいくつか」で選ぶ",
    body: "部品の形は利用者に操作の約束を伝えます。約束と実際の動きがずれると保存し忘れ、選択肢の見落とし、長いスクロールが起きます。テーマ16が API 設計を扱うのに対し、ここでは画面要件に対してどの部品を選ぶかを扱います。",
  },
  sharedPrinciples: [
    "各入力について即時反映か確定送信か、排他か複数か、選択肢の数を先に書く。",
    "二値の即時反映にはスイッチを使い、同じ画面に保存ボタンを置かない。",
    "排他・2〜4択はセグメントなどで候補をすべて見せる。",
    "排他・6択以上は1行に畳み、必要なら検索付きシートで選ばせる。",
  ],
  termIds: [
    "ui-control-selection",
    "instant-apply-vs-submit",
    "option-count-threshold",
    "segmented-control",
    "modal-sheet-disclosure",
    "selection-matrix",
  ],
  demos: [
    {
      id: "control-selection",
      title: "具体例：コントロール選択シミュレーター",
      caption:
        "通知・並び順・都道府県の3場面で Before / After を切り替え、スイッチ・ドロップダウン・ラジオ・シートを触って比べられます。",
      file: "demos/ControlSelectionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "設定でスイッチを切り替えたのに反映されていない、3択がドロップダウンに隠れている、都道府県のために47行スクロールする。機能は動いていても、期待する操作と画面が要求する操作がずれています。",
    cognitiveOrStructural:
      "利用者は部品の形から「触ればすぐ変わる」「あとで送る」「ひとつだけ選ぶ」と学習します。約束と動きがずれると、操作が効いたかを確かめ直すコストがかかります。",
    whyItSolves:
      "即時反映にスイッチを使い保存を外せば状態と結果が一致します。少数の排他選択を見せれば開閉が減り、多数は畳んで検索できればフォームが短く保たれます。",
    practicalPrinciples:
      "選択マトリクスに当てはめ、外れる場合は理由を添えます。プラットフォームの慣習に合わせることも学習コストを下げる判断です。",
  },
  engineering: {
    conclusion:
      "部品の種類と個数の組み合わせは一部検出できるが、その設定が即時反映であるべきかは仕様を読まないと決められない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "スイッチと保存ボタンの同居",
        detect: "partial",
        autofix: "impossible",
        tools: ["画面構造の静的検査", "UI レビュー"],
        notes: "同居は拾えるが、別項目のための保存かもしれない。",
      },
      {
        target: "少数の選択肢を隠すピッカー",
        detect: "partial",
        autofix: "partial",
        tools: ["選択肢数の静的カウント", "コンポーネント lint"],
        notes: "動的一覧は判断しにくい。",
      },
      {
        target: "多数のラジオボタンの羅列",
        detect: "possible",
        autofix: "partial",
        tools: ["DOM の option 件数", "アクセシビリティツリー"],
        notes: "置き換え先は検索の要否による。",
      },
      {
        target: "タップ領域が 44pt 未満",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core", "座標計測"],
        notes: "アクセシビリティ検査で測れる。",
      },
      {
        target: "シート・モーダル・展開の適切さ",
        detect: "impossible",
        autofix: "impossible",
        tools: ["文脈レビュー"],
        notes: "流れを止めてよいかは作業の文脈による。",
      },
    ],
    rootCauses: [
      "通知のように即時反映が自然な設定と、確認が必要な設定は見た目だけでは区別できない。",
      "しきい値は目安であり、ラベル長や説明の有無で適切な部品が変わる。",
      "自動置換は画面全体の流れや前後入力との一貫性を崩すことがある。",
    ],
    realisticApproach:
      "静的検査で形の不一致を止め、反映タイミングと選択肢の数は仕様とレビューで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["コンポーネントカタログ lint", "Playwright", "axe-core"],
      impossibleReason: "その設定が即時反映かはドメイン仕様による。",
      guardrails: [
        "checkbox / radio / switch の role とラベルを正しく結ぶ。",
        "select に3択しかない静的一覧を入れない（セグメントやラジオを検討）。",
      ],
      codeExample: {
        language: "html",
        title: "少数の排他選択は radio グループで見せる",
        source: `<fieldset>
  <legend>並び順</legend>
  <label><input type="radio" name="sort" value="new" checked /> 新しい順</label>
  <label><input type="radio" name="sort" value="pop" /> 人気順</label>
  <label><input type="radio" name="sort" value="quick" /> 調理時間が短い順</label>
</fieldset>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["タップ領域計測", "Playwright 390px"],
      impossibleReason: "軽い選択のための全画面モーダルが許容されるかは文脈による。",
      guardrails: [
        "都道府県など長い一覧はネイティブ select より検索付きボトムシートを検討する。",
        "トグルは変更を即座に UI とデータに反映する。",
      ],
      codeExample: {
        language: "css",
        title: "シート内リストのタップ領域",
        source: `.picker-sheet button {
  min-height: 44px;
  padding: var(--space-8) var(--space-16);
  width: 100%;
  text-align: left;
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview", "UI テスト", "HIG チェックリスト"],
      impossibleReason: "Picker とシートのどちらが学習しやすいかは利用者調査が必要な場合がある。",
      guardrails: [
        "@AppStorage などで即時反映の Toggle を保存ボタンなしで配線する。",
        "2〜4択は .pickerStyle(.segmented)、多数は .sheet と searchable を使う。",
      ],
      codeExample: {
        language: "swift",
        title: "設定の意味からコントロールを決める",
        source: `Toggle("新着レシピの通知", isOn: $isOn)
  .onChange(of: isOn) { _, on in NotificationScheduler.shared.setEnabled(on) }

Picker("並び順", selection: $order) { ForEach(SortOrder.allCases) { Text($0.rawValue).tag($0) } }
  .pickerStyle(.segmented)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "TalkBack", "Material コンポーネントレビュー"],
      impossibleReason:
        "Exposed dropdown と bottom sheet の選択は情報密度と頻度のトレードオフによる。",
      guardrails: [
        "Switch は即時反映、Checkbox は確定送信のグループにまとめる。",
        "6件超の単一選択は ModalBottomSheet と LazyColumn、必要なら検索を付ける。",
      ],
      codeExample: {
        language: "kotlin",
        title: "排他選択のしきい値",
        source: `when (options.size) {
  in 2..4 -> SingleChoiceSegmentedButtonRow(options)
  in 5..5 -> RadioColumn(options)
  else -> PrefecturePickerSheet(options) // 検索付き
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "フォームはネイティブコントロールの意味を壊さず、キーボードで全操作できる。",
        "表示切替や並び順など即時反映の排他選択はセグメント風 UI で候補を見せる。",
      ],
      constraints: [
        "マウスとキーボードの両方で、開閉のない選択を優先できる。",
        "モーダルは本当に注意を止める必要があるときだけ使う。",
      ],
      interactions: [
        "スイッチ操作後に追加の保存を要求しない。",
        "長い select は検索またはタイプアヘッドを付ける。",
      ],
      detectionNotes:
        "DOM で switch + submit の同居と、option 件数と select の組み合わせを検査する。",
      sourceIds: ["nng-heuristics", "material-3"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "片手操作を想定し、軽い選択を全画面モーダルにしない。",
        "ボトムシートは文脈を残したまま長い一覧を選べる。",
      ],
      constraints: [
        "タップ領域 44px 相当と、ソフトキーボード表示中のシート高さ。",
        "電波が遅い環境でも即時反映のフィードバックを見せる。",
      ],
      interactions: ["シートはスワイプまたは閉じるで戻れる。", "検索で候補を絞れる。"],
      detectionNotes: "Playwright でタップ後の反映と、3択メニューの開閉回数を確認する。",
      sourceIds: ["material-3-dialogs", "apple-hig-buttons"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "Toggle・Picker・sheet の HIG 慣習に合わせ、約束と動きを一致させる。",
        "LabeledContent と navigationLink ピッカーで長い一覧を畳む。",
      ],
      constraints: [
        "Dynamic Type でもセグメントとシート行が読める。",
        "セーフエリア内にシートを収める。",
      ],
      interactions: ["searchable で都道府県などを絞る。", "シートは detent で高さを調整する。"],
      detectionNotes: "SwiftUI で pickerStyle と sheet の組み合わせをコードレビューする。",
      sourceIds: ["apple-hig-buttons", "apple-hig-alerts"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material の switch / checkbox / radio / exposed dropdown の役割分担を守る。",
        "単一選択の長い一覧は bottom sheet と検索を組み合わせる。",
      ],
      constraints: [
        "フォントスケール拡大でも行が欠けない。",
        "複数ウィンドウでもシートが遮らない。",
      ],
      interactions: [
        "即時反映の Switch は haptic や snackbar で確認する。",
        "シート外タップで閉じる。",
      ],
      detectionNotes: "Compose で SegmentedButton と ModalBottomSheet の使い分けを lint する。",
      sourceIds: ["material-3", "material-3-dialogs"],
    },
  },
  checklist: [
    "スイッチを使う設定は切り替えた瞬間に反映されるか。同画面の保存ボタンと約束が食い違っていないか。",
    "排他選択の数に対し部品が合っているか。2〜4択がドロップダウンに隠れていないか。",
    "6択以上をラジオの長い一覧にしていないか。検索と現在値の表示があるか。",
  ],
  relatedThemeIds: ["13", "16", "17"],
  sourceIds: ["apple-hig-buttons", "material-3-dialogs", "nng-heuristics", "material-3"],
} satisfies CompleteTheme;
