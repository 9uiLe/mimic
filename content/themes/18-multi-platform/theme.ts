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
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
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
    "iOS の左端スワイプバックや Android のシステムバック、Web のブラウザ戻るが無効化されていないか。",
    "アラート・日付ピッカー・共有シートを自前 UI で作ろうとしていないか。",
    "共通にするものと変えるものが設計書や PR 説明に明記されているか。",
  ],
  relatedThemeIds: ["09", "11", "17", "37"],
  sourceIds: ["apple-hig", "material-3", "nng-heuristics", "mdn-hover"],
} satisfies CompleteTheme;
