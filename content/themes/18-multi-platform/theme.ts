import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "18",
  slug: "18-multi-platform",
  status: "complete",
  category: "systems-quality",
  title: { ja: "マルチプラットフォーム設計", en: "Multi-Platform Design" },
  summary:
    "ブランドの一貫性を保ちながら、Web・iOS・Android それぞれの操作慣習に適応させる設計判断を学びます。",
  tldr: {
    lead: "統一すべきはブランドと情報構造、合わせるべきは各環境の操作慣習",
    body: "ピクセル単位まで完全一致させると、どれかの環境のユーザーにとって使いにくい移植になります。色・言葉・情報設計は共通化し、戻る操作・ダイアログ・主要アクションの位置は各環境の慣習に委ねます。",
  },
  sharedPrinciples: [
    "ドメイン概念、情報構造、ブランドカラー、マイクロコピーは共通化する。",
    "ナビゲーション、戻る、ダイアログ、システムシートは各環境の標準に任せる。",
    "独自部品は、その操作がプロダクトの差別化要因であるときに限る。",
  ],
  termIds: [
    "multi-platform",
    "hig",
    "material-3",
    "platform-conventions",
    "uncanny-valley-ui",
    "adaptive-ui",
    "jakob-law",
  ],
  demos: [
    {
      id: "platform-compare",
      title: "具体例：実行環境 × Before / After",
      caption:
        "Web / iOS / Android と、他環境の流儀の移植か慣習への適応かを切り替えて比較できます。",
      file: "demos/PlatformCompareDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "工数削減のために一つのデザインを他環境へそのまま流し込むと、戻るジェスチャーが効かない、確認ボタンの位置が逆で誤操作する、といった摩擦が起きます。",
    cognitiveOrStructural:
      "ユーザーは他のプロダクトで何千回も標準操作を繰り返しています。慣習に沿えば認知負荷はほぼゼロになり、独自流儀を強いると毎回考えさせます。",
    whyItSolves:
      "共通層と適応層を分けると、ブランド体験と操作の自然さを両立できます。ヤコブの法則どおり、学習済みの操作を壊さないことが最短です。",
    practicalPrinciples:
      "迷ったら操作は環境、表現はブランド。汎用的な設定画面や入力フォームで車輪の再発明をしません。",
  },
  engineering: {
    conclusion:
      "部分的に検知可能だが、境界判断と自動修正は不可能。非推奨 API やタップ領域不足は静的解析できるが、ブランド独自性を優先すべきかは機械化できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "最小タップ領域",
        detect: "possible",
        autofix: "partial",
        tools: ["UI テスト", "Lint"],
        notes: "寸法は測れる。",
      },
      {
        target: "文字拡大への追従",
        detect: "possible",
        autofix: "impossible",
        tools: ["固定 font-size の Lint"],
        notes: "崩れの直し方は設計判断。",
      },
      {
        target: "標準コンポーネントの未使用",
        detect: "partial",
        autofix: "impossible",
        tools: ["AST 検査"],
        notes: "独自 Dialog の意図はコードから読めない。",
      },
      {
        target: "ブランド統一 vs 慣習のトレードオフ",
        detect: "impossible",
        autofix: "impossible",
        tools: ["プロダクト判断"],
        notes: "差別化方針が前提になる。",
      },
    ],
    rootCauses: [
      "意図的なブランド表現と、無自覚な他環境からのコピペは、コード構造だけでは区別できない。",
      "ジェスチャーの気持ちよさは実機の物理操作でないと評価できない。",
      "OS のメジャーアップデートごとに慣習自体が変化する。",
    ],
    realisticApproach:
      "共通のドメイン意図だけを抽象化し、確認ダイアログや戻る操作は各環境の標準部品に委ねる。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright", "axe-core", "ESLint"],
      impossibleReason: "ブラウザの戻るとアプリ内ナビのどちらを優先するかは情報設計による。",
      guardrails: [
        "ブラウザの戻るボタンと URL を壊す独自履歴操作をしない。",
        "hover だけに依存する主要操作を置かない。",
      ],
      codeExample: {
        language: "html",
        title: "Web ではリンクと履歴を標準のまま使う",
        source: `<a href="/settings/notifications">通知設定</a>
<dialog>
  <form method="dialog">
    <p>下書きを削除しますか？</p>
    <button value="cancel">キャンセル</button>
    <button value="delete">削除する</button>
  </form>
</dialog>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright 390px", "axe-core"],
      impossibleReason: "モバイルブラウザの戻るジェスチャーとアプリ内 UI の干渉は実機確認が必要。",
      guardrails: [
        "ブラウザの戻るを奪う全画面独自ナビを避ける。",
        "主要操作はタッチ可能なサイズで、hover 前提にしない。",
      ],
      codeExample: {
        language: "css",
        title: "モバイル Web はブラウザ UI を前提にする",
        source: `@media (hover: none) {
  .tooltip { display: none; }
  .nav-back { min-height: 44px; min-width: 44px; }
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["XCUITest", "SwiftLint", "Accessibility Audit"],
      impossibleReason: "エッジスワイプと独自ジェスチャーの競合は実機でないと分からない。",
      guardrails: [
        "戻るは左端スワイプと前画面名を残す。",
        "確認は自前モーダルではなく alert を使う。",
      ],
      codeExample: {
        language: "swift",
        title: "iOS 標準の alert に委ねる",
        source: `content.alert("下書きを削除しますか？", isPresented: $isPresented) {
  Button("削除する", role: .destructive, action: onDelete)
  Button("キャンセル", role: .cancel) {}
} message: {
  Text("この操作は取り消せません。")
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose UI Test", "Android Lint", "detekt"],
      impossibleReason: "Predictive Back と独自ナビの干渉は実機確認が必要。",
      guardrails: [
        "システムバックと Predictive Back を無効化しない。",
        "主要作成操作は FAB など Material の位置に置く。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Material の AlertDialog に委ねる",
        source: `AlertDialog(
  onDismissRequest = onDismiss,
  title = { Text("下書きを削除しますか？") },
  text = { Text("この操作は取り消せません。") },
  confirmButton = { TextButton(onClick = onDelete) { Text("削除する") } },
  dismissButton = { TextButton(onClick = onDismiss) { Text("キャンセル") } },
)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "URL、ブラウザの戻る、キーボード操作を Web の慣習として守る。",
        "アプリのタブバーをデスクトップ Web に無理に移植しない。",
      ],
      constraints: [
        "広い画面では情報密度を上げられるが、モバイルアプリの下部タブをそのまま置くと間延びする。",
        "hover は使えるが、それだけに依存しない。",
      ],
      interactions: [
        "リンクは本物のリンクにする。",
        "ダイアログはフォーカスを閉じ込め、Esc で閉じられる。",
      ],
      detectionNotes: "Playwright で history.back とキーボード操作を確認する。",
      sourceIds: ["nng-heuristics", "mdn-hover", "wcag-focus-visible"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "モバイル Web はアプリのコピーではなく、ブラウザの戻るとタッチを前提にする。",
        "iOS 風の大きなタイトルや Android 風 FAB を、ブラウザ内で無理に再現しない。",
      ],
      constraints: [
        "ブラウザ UI が上下にあり、アプリのセーフエリアとは別物。",
        "ホーム画面追加時以外は、OS のタブバーを持てない。",
      ],
      interactions: ["戻るはブラウザ操作を優先する。", "主要操作は画面内の明確なボタンにする。"],
      detectionNotes: "390px の Playwright で戻る操作とタッチターゲットを確認する。",
      sourceIds: ["mdn-hover", "wcag-target-size-minimum", "nng-heuristics"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "タイトルは中央寄せ、戻るは前画面名、確定は右上、が基本の文法。",
        "主要作成操作はナビバー右上かツールバーに置き、FAB をタブバー上に浮かせない。",
      ],
      constraints: [
        "エッジスワイプを独自ジェスチャーで奪わない。",
        "アラートのボタン順は HIG に合わせる。",
      ],
      interactions: ["左端スワイプで戻れる。", "システムシートとピッカーを優先する。"],
      detectionNotes: "XCUITest でエッジスワイプと標準 alert の有無を確認する。",
      sourceIds: ["apple-hig", "apple-hig-alerts", "apple-hig-buttons"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "タイトルは左寄せ、戻るはシステムバック、主要作成は FAB が基本の文法。",
        "ダイアログは左揃えテキストと右下のテキストボタンにする。",
      ],
      constraints: [
        "Predictive Back を無効化しない。",
        "iOS 風の中央タイトルと「‹ 設定」を自前描画しない。",
      ],
      interactions: [
        "システムバックで前画面へ戻れる。",
        "Material の Top App Bar と Navigation Bar を使う。",
      ],
      detectionNotes: "Compose UI Test と実機のシステムバック確認を使う。",
      sourceIds: ["material-3", "material-3-fab", "material-3-dialogs"],
    },
  },
  checklist: [
    "iOS の左端スワイプバックや Android のシステムバック、Web のブラウザ戻るが無効化されていないか。",
    "アラート・日付ピッカー・共有シートを自前 UI で作ろうとしていないか。",
    "共通にするものと変えるものが設計書や PR 説明に明記されているか。",
  ],
  relatedThemeIds: ["09", "11", "17", "37"],
  sourceIds: ["apple-hig", "material-3", "nng-heuristics", "mdn-hover"],
} satisfies CompleteTheme;
