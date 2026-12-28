import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "01",
  slug: "01-visual-hierarchy",
  status: "complete",
  category: "visual-brand",
  title: { ja: "視覚的階層", en: "Visual Hierarchy" },
  summary:
    "画面を開いた瞬間に「どこを見て、次に何をすればいいか」を迷わせないための最も基礎的な設計技術。具体例・専門用語・認知メカニズム・自動化の限界までを整理します。",
  tldr: {
    lead: "全部を同じ強さで見せると、結果的に何も目立たない",
    body: "視覚的階層とは、情報の重要度を「サイズ・太さ・濃淡・余白」の物理的な強弱に変換し、ユーザーの視線を意図した順番に誘導する技術です。",
  },
  sharedPrinciples: [
    "優先度は Primary / Secondary / Tertiary の3段階に絞る。",
    "サイズだけで差をつけず、濃淡と余白を組み合わせる。",
    "1画面の主 CTA は原則1つにする。",
    "スクイントテストで、文字が読めなくても主役と主操作が分かるか確かめる。",
  ],
  termIds: [
    "visual-hierarchy",
    "focal-point",
    "scannability",
    "typographic-scale",
    "squint-test",
    "priority-tiers",
    "preattentive-processing",
  ],
  demos: [
    {
      id: "plan-card",
      title: "具体例① プラン確認カード（触って比較）",
      caption: "Before / After を切り替え、スクイントテストと4変数の個別トグルで差を体感できます。",
      file: "demos/PlanCardDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "activity-list",
      title: "具体例② 通知リスト（流し読みの差）",
      caption: "Primary・Secondary・Tertiary の3段階だけでスキャン速度が変わります。",
      file: "demos/ActivityListDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "機能や注釈が増えるたびに文字を大きくしたり枠で囲ったりすると、全要素が同じ視覚的重みになり、ユーザーは最初の1〜2秒で画面の目的を掴めず離脱や誤操作を起こします。",
    cognitiveOrStructural:
      "人間の視覚は左上から順に精読するのではなく、前注意的処理によって大きさ・明度差・色・位置・余白から無意識に重要度とグループを判定しています。",
    whyItSolves:
      "プロダクト上の重要度と視覚的な強さを一致させると、ユーザーは「どれが大事か」を頭で考えずに済むため、認知負荷が下がり次のアクションへ迷わず進めます。",
    practicalPrinciples:
      "優先度は3段階に絞ります。サイズだけで差をつけようとせず、文字の濃淡と余白を組み合わせ、1画面の主 CTA は原則1つにします。",
  },
  engineering: {
    conclusion:
      "部分的なルール違反の検知は可能だが、完全な自動検知・自動修正は不可能。トークン違反やコントラスト比などの下限ルールは自動化できますが、「この画面で何が一番重要であるべきか」はコード構造だけでは解けません。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "定義外フォントサイズ・生カラーコード",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "ESLint", "SwiftLint", "detekt"],
        notes: "トークン外の値は静的解析で拾える。",
      },
      {
        target: "文字と背景のコントラスト比（WCAG）",
        detect: "possible",
        autofix: "impossible",
        tools: ["axe-core", "Accessibility Audit"],
        notes: "比は計算できるが、自動で色を変えると階層が崩れる。",
      },
      {
        target: "1画面内の Primary ボタン2個以上",
        detect: "possible",
        autofix: "impossible",
        tools: ["UI テスト", "コンポーネント検査"],
        notes: "強調ボタンの個数は数えられる。",
      },
      {
        target: "見出しと本文のサイズ比",
        detect: "possible",
        autofix: "impossible",
        tools: ["DOM / レイアウトスナップショット"],
        notes: "比率は測れるが、最適値は画面目的による。",
      },
      {
        target: "どの情報が最優先かの妥当性",
        detect: "impossible",
        autofix: "impossible",
        tools: ["人間によるタスク・事業文脈の判断"],
        notes: "AST や DOM に正解が存在しない。",
      },
      {
        target: "サイズ・色・余白・画像の総合バランス",
        detect: "impossible",
        autofix: "impossible",
        tools: ["視覚レビュー", "スクイントテスト"],
        notes: "非線形な見た目の強さは閾値化できない。",
      },
    ],
    rootCauses: [
      "意味的優先度の欠如：その画面で価格が最優先か警告が最優先かは、ビジネス目的とユーザー文脈で決まる。",
      "視覚的重みの非線形性：サイズ・太さ・色・余白・写真・周囲の密度が掛け合わさる。",
      "自動修正の安全性リスク：機械的に薄くすると、法的注意やエラーメッセージまで目立たなくなる。",
    ],
    realisticApproach:
      "完全自動化を目指す代わりに、デザインシステムの API 側で役割（Primary / Secondary / Tertiary）を型として強制し、エンジニアは「この要素はどの役割か」だけを決める。",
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
      role: "applies",
    },
    android: {
      status: "applies",
      role: "applies",
    },
  },
  checklist: [
    "画面をぼかして見たとき、最初に目が止まる場所と押すべきボタンが1秒でわかるか。",
    "画面内のテキストの強さが Primary / Secondary / Tertiary の3段階に収まっているか。",
    "同じ画面に強い塗りつぶしボタンが2つ以上並んで奪い合っていないか。",
  ],
  relatedThemeIds: ["02", "04", "05", "17"],
  sourceIds: ["nng-visual-hierarchy", "wcag-contrast-minimum", "apple-hig-layout", "material-3"],
} satisfies CompleteTheme;
