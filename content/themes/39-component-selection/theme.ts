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
    "スイッチを使う設定は切り替えた瞬間に反映されるか。同画面の保存ボタンと約束が食い違っていないか。",
    "排他選択の数に対し部品が合っているか。2〜4択がドロップダウンに隠れていないか。",
    "6択以上をラジオの長い一覧にしていないか。検索と現在値の表示があるか。",
  ],
  relatedThemeIds: ["13", "16", "17"],
  sourceIds: ["apple-hig-buttons", "material-3-dialogs", "nng-heuristics", "material-3"],
} satisfies CompleteTheme;
