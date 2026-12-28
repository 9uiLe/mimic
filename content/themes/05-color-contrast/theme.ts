import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "05",
  slug: "05-color-contrast",
  status: "complete",
  category: "visual-brand",
  title: { ja: "色彩とコントラスト", en: "Color & Contrast" },
  summary:
    "色を飾りではなく、面積の配分・意味・読みやすさの道具として使う方法。60-30-10の配分、意味を持つ色、色だけに頼らない伝え方を、画面を触りながら確かめます。",
  tldr: {
    lead: "色は少なく、意味を持たせ、色だけに頼らない",
    body: "画面の色は、背景を広く、補助面をその次に、アクセントを最も少なく配分すると落ち着きます。状態を表す色は意味と結びつけ、色が見分けられない人にも伝わるよう、アイコンや文言を添えます。",
  },
  sharedPrinciples: [
    "アクセントは1画面に1つの役割へ絞る。",
    "状態色は成功・警告・エラーの意味に固定し、装飾には使わない。",
    "文字のコントラストは WCAG の基準を下限として確認する。",
    "色で状態を示すときは、必ずアイコンか文言を併用する。",
  ],
  termIds: [
    "color-system",
    "sixty-thirty-ten",
    "semantic-color",
    "contrast-ratio",
    "use-of-color",
    "color-vision-deficiency",
    "dark-mode",
  ],
  demos: [
    {
      id: "menu-home",
      title: "具体例① 献立ホーム（60-30-10の配分）",
      caption:
        "3つの配分を切り替え、アクセント面積が印象と操作の見つけやすさをどう変えるか比べられます。",
      file: "demos/MenuHomeDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "status-color",
      title: "具体例② ステータス表示（意味を持つ色）",
      caption: "意味を持つ色と飾りの色で、状態が色とアイコンから読めるか比べられます。",
      file: "demos/StatusColorDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "画面ごとに違う色を足すとアクセントが効かなくなり、成功と失敗の色も揺れます。状態を色だけで示すと、色覚特性や屋外では伝わらないことがあります。",
    cognitiveOrStructural:
      "広い面積の色は背景として扱われ、狭い強い色が目立ちます。赤は危険、緑は完了といった結びつきは慣習的ですが、色を見分けられない場合は手がかりになりません。",
    whyItSolves:
      "面積配分・意味・冗長な手がかりを分けて設計すると、アクセントが本当に目立たせたい場所に残り、意味が画面をまたいで揃います。",
    practicalPrinciples: "ライトとダークの両方で同じ確認を行い、色を役割名で呼び出します。",
  },
  engineering: {
    conclusion: "コントラスト比は機械的に測れるが、色の意味や配分の妥当性は自動化できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "文字と背景のコントラスト比",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core", "Accessibility Audit"],
        notes: "背景が一意でないと測定が難しい。",
      },
      {
        target: "トークン外の生の色指定",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint"],
        notes: "セマンティックトークンへ寄せる。",
      },
      {
        target: "色だけで状態を伝えている",
        detect: "partial",
        autofix: "impossible",
        tools: ["アイコン・ラベル検査"],
        notes: "role 定義が必要。",
      },
      {
        target: "60-30-10 の配分が適切か",
        detect: "partial",
        autofix: "impossible",
        tools: ["面積計測"],
        notes: "適否は目的判断。",
      },
      {
        target: "色が意味どおりに使われているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["仕様レビュー"],
        notes: "赤がブランド色の画面もある。",
      },
    ],
    rootCauses: [
      "色の意味は文化・業界・文脈で変わる。",
      "コントラストを機械的に上げると階層が崩れることがある。",
      "色覚シミュレーションは近似に過ぎない。",
    ],
    realisticApproach:
      "色を役割名で呼び出し、状態表示コンポーネントがアイコンと文言を必ず持つ構造にする。",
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
    "アクセントカラーは、本当に目立たせたい操作や状態だけに使われているか。",
    "成功・警告・エラーの色は、画面をまたいで同じ意味で使われているか。",
    "状態を色だけで伝えていないか。ライトとダークの両方で、文字のコントラストは足りているか。",
  ],
  relatedThemeIds: ["01", "04", "17", "06"],
  sourceIds: [
    "wcag-contrast-minimum",
    "wcag-use-of-color",
    "material-3",
    "apple-hig-accessibility",
  ],
} satisfies CompleteTheme;
