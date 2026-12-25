import type { CompleteTheme } from "../../../schema/theme.ts";

export const theme = {
  id: "18",
  slug: "18-multi-platform",
  titleJa: "マルチプラットフォーム設計",
  titleEn: "Multi-Platform Design",
  phase: 4,
  status: "complete",
  summary:
    "ブランドの一貫性を保ちながら、Web / iOS / Android それぞれの操作慣習に適応させる設計判断を学ぶ。",
  tldr: {
    lead: "統一すべきはブランドと情報構造、合わせるべきは操作慣習",
    body: "ピクセル単位まで完全一致させると、どれかの環境のユーザーにとって使いにくい移植になります。色・言葉遣い・情報設計は共通化し、ナビゲーション・戻る・ダイアログは各環境の標準に委ねます。",
  },
  glossaryIds: [
    "multi-platform",
    "hig",
    "material-design-3",
    "platform-conventions",
    "jakobs-law",
    "uncanny-valley-ui",
    "adaptive-ui",
  ],
  demos: [
    {
      id: "platform-idiom",
      title: "実行環境 × Before / After",
      description: "Web / iOS / Android と、他環境の流儀の移植 vs 慣習への適応を切り替えて比べる。",
    },
  ],
  problem:
    "デザイン工数や実装を減らしたいという理由で、ある環境の案を別環境へそのまま流し込むと、戻るジェスチャーが効かない、確認ボタンの位置が逆で誤操作する、といった摩擦が発生します。",
  mechanism:
    "ユーザーは対象プロダクト以外の時間で、ブラウザや OS の標準操作を何千回も繰り返しています。慣習に沿えば認知負荷はほぼゼロになり、独自流儀を強いると毎回「この画面はどう戻るのか」を考えさせます。",
  whyItWorks:
    "ドメインの概念・画面遷移の骨格・ブランドカラー・マイクロコピーは共通化し、システム部品（ナビ、シート、ピッカー、権限ダイアログ）は各環境の標準に任せることで、ブランド体験と操作の自然さを両立できます。",
  principles: [
    "迷ったら操作は環境標準、表現はブランド。",
    "独自コンポーネントは、その操作がプロダクトの差別化要因であるときだけにする。",
    "汎用の設定画面や入力フォームで車輪の再発明をしない。",
  ],
  engineering: {
    conclusion:
      "部分的に検知可能だが、境界判断と自動修正は不可能。非推奨 API やタップ領域不足は静的解析できるが、「この画面ではブランド独自性を優先すべきか」はプロダクト戦略上の判断であり機械化できない。",
    checks: [
      {
        target: "最小タップ領域",
        detect: "possible",
        autofix: "partial",
        means: "UI テストや Lint でフレームサイズを検証",
      },
      {
        target: "文字拡大への追従",
        detect: "possible",
        autofix: "impossible",
        means: "固定 fontSize の Lint。折り返し崩れの修正は設計判断",
      },
      {
        target: "標準コンポーネントの未使用",
        detect: "partial",
        autofix: "impossible",
        means: "独自 Dialog や自前 Back の実装意図は AST から読めない",
      },
      {
        target: "ブランド統一 vs 慣習のトレードオフ",
        detect: "impossible",
        autofix: "impossible",
        means: "プロダクトの差別化方針が前提になる",
      },
    ],
    rootCauses: [
      "意図的なブランド表現と、他環境からの無自覚なコピーは、コード構造だけでは区別できない。",
      "エッジスワイプと横スクロールの競合など、ジェスチャーの気持ちよさは実機でないと評価できない。",
      "OS やブラウザのメジャーアップデートごとに慣習自体が変化し続ける。",
    ],
    solution:
      "共通層（用語・トークン・情報構造）と適応層（ナビ・戻る・ダイアログ）を設計書とコードの両方で分け、標準部品を既定にする。",
  },
  platforms: {
    "web-desktop": {
      applicability: "applicable",
      role: "applies",
      principles: [
        "戻るはブラウザ履歴と URL で成立させる。",
        "確認はネイティブの dialog か、それに準じたフォーカス管理のあるモーダルを使う。",
      ],
      constraints: [
        "独自のハンバーガーだけに主要ナビを閉じ込めない。広い画面では見えるナビを優先する。",
        "モバイルアプリの FAB を PC 画面の右下に浮かせない。",
      ],
      interactions: [
        "ブラウザバックを奪う SPA 遷移を避ける。",
        "キーボードの Esc でモーダルを閉じられるようにする。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Playwright history.back", "axe-core", "ESLint"],
        notes: "履歴破壊はテストできる。ブランド上の独自 UI の必然性は判断できない。",
      },
      guardrails: [
        "主要画面は固有 URL を持つ。",
        "確認ダイアログはフォーカスを閉じ込め、閉じたら元の操作へ戻す。",
      ],
      codeExample: {
        language: "html",
        title: "ブラウザ標準の確認ダイアログ",
        code: `<dialog id="confirm-delete">
  <form method="dialog">
    <p>下書きを削除しますか？この操作は取り消せません。</p>
    <button value="cancel">キャンセル</button>
    <button value="delete">削除する</button>
  </form>
</dialog>`,
      },
    },
    "web-mobile": {
      applicability: "applicable",
      role: "applies",
      principles: [
        "モバイルブラウザでも、アプリのタブバーを無理に再現しない。",
        "主要操作は親指が届く位置へ置き、OS アプリのコピーではなく Web の慣習（戻る、共有）を守る。",
      ],
      constraints: [
        "アドレスバーの出入りで下部固定 UI が隠れないこと。",
        "iOS Safari のエッジスワイプ戻るを独自ジェスチャーで阻害しない。",
      ],
      interactions: [
        "共有は navigator.share が使えるならそれを優先する。",
        "hover メニューをモバイル幅で使わない。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Playwright モバイルエミュレーション", "axe-core"],
        notes: "戻る阻害やタップ領域は測れる。見た目の移植感は人が判断する。",
      },
      guardrails: [
        "画面端のスワイプを preventDefault しない。",
        "アプリ専用の中央タイトル＋‹戻るを Web に持ち込まない。",
      ],
      codeExample: {
        language: "tsx",
        title: "Web モバイルの戻ると主要操作",
        code: `<header>
  <a href="/drafts">下書き一覧</a>
  <h1>下書き</h1>
</header>
<main>{/* 内容 */}</main>
<div className="sticky-actions">
  <button type="button">保存</button>
</div>`,
      },
    },
    ios: {
      applicability: "applicable",
      role: "core",
      principles: [
        "戻るボタンに前画面名を出し、左端エッジスワイプを維持する。",
        "タイトルは中央寄せ、確定操作は右上。主要作成はナビバーかツールバーへ置く。",
      ],
      constraints: [
        "タブバー上に Material 風 FAB を浮かせない。",
        "アラートは中央揃え＋均等幅ボタン（左キャンセル、右が破壊的操作）の標準に合わせる。",
      ],
      interactions: [
        "エッジスワイプと横スクロールが競合しないよう、画面端のジェスチャーを奪わない。",
        "共有・権限・日付はシステムシートを使う。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["XCUITest", "Accessibility Audit", "SwiftLint"],
        notes: "標準 Alert 未使用は一部検知できる。移植の違和感はレビューが必要。",
      },
      guardrails: [
        "自前モーダルより .alert / .confirmationDialog を既定にする。",
        "NavigationStack の標準戻るを隠さない。",
      ],
      codeExample: {
        language: "swift",
        title: "標準アラートに委ねる",
        code: `content.alert("下書きを削除しますか？", isPresented: $isPresented) {
  Button("削除する", role: .destructive, action: onDelete)
  Button("キャンセル", role: .cancel) {}
} message: {
  Text("この操作は取り消せません。")
}`,
      },
    },
    android: {
      applicability: "applicable",
      role: "core",
      principles: [
        "戻るはシステムバックと Predictive Back に委ね、タイトルは左寄せ。",
        "主要作成アクションは FAB など親指が届く位置へ置く。",
      ],
      constraints: [
        "iOS 風の中央タイトルと「‹ 設定」を自前描画しない。",
        "ダイアログは左揃えテキスト＋右下のテキストボタンという Material の並びに合わせる。",
      ],
      interactions: [
        "システムバックを独自の画面内戻るだけで置き換えない。",
        "日付・権限・共有はプラットフォームの標準 UI を使う。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Compose UI Test", "Android Lint", "detekt"],
        notes: "標準コンポーネント未使用は一部検知できる。戦略上の独自 UI は判断できない。",
      },
      guardrails: ["AlertDialog と TopAppBar を既定にする。", "OnBackPressed を握りつぶさない。"],
      codeExample: {
        language: "kotlin",
        title: "Material の確認ダイアログ",
        code: `AlertDialog(
  onDismissRequest = onDismiss,
  title = { Text("下書きを削除しますか？") },
  text = { Text("この操作は取り消せません。") },
  confirmButton = { TextButton(onClick = onDelete) { Text("削除する") } },
  dismissButton = { TextButton(onClick = onDismiss) { Text("キャンセル") } },
)`,
      },
    },
  },
  checklist: [
    "ブラウザバック、iOS の左端スワイプ、Android のシステムバックが独自ナビで無効化されていないか。",
    "アラート・日付ピッカー・共有・権限要求を、標準で代替できるのに自前 UI で作っていないか。",
    "共通にするもの（用語・色トークン・情報構造）と変えるもの（ナビ・主要アクション位置）が PR に明記されているか。",
  ],
  relatedThemeIds: ["09", "11", "17"],
  sourceIds: ["apple-hig", "material-3", "nng-jakob", "apple-hig-alerts", "material-dialogs"],
} as const satisfies CompleteTheme;
