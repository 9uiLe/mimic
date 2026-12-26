import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "05",
  slug: "05-color-contrast",
  status: "complete",
  phase: 1,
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
      caption: "3つの配分を切り替え、アクセント面積が印象と操作の見つけやすさをどう変えるか比べられます。",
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
    practicalPrinciples:
      "ライトとダークの両方で同じ確認を行い、色を役割名で呼び出します。",
  },
  engineering: {
    conclusion:
      "コントラスト比は機械的に測れるが、色の意味や配分の妥当性は自動化できない。",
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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["axe-core", "Stylelint"],
      impossibleReason: "グラデーション背景ではコントラスト測定位置が曖昧になる。",
      guardrails: [
        "color: var(--color-*) のみ許可する。",
        "状態バナーは role とアイコンを必須にする。",
      ],
      codeExample: {
        language: "css",
        title: "セマンティックカラー",
        source: `.banner--success { color: var(--color-success); background: var(--color-success-soft); }
.banner--danger { color: var(--color-danger); background: var(--color-danger-soft); }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Lighthouse", "axe-core"],
      impossibleReason: "屋外の直射日光下ではコントラスト合格でも見えにくいことがある。",
      guardrails: [
        "アクセントは主 CTA と選択中チップに限定する。",
        "prefers-color-scheme 両方でトークンを検証する。",
      ],
      codeExample: {
        language: "css",
        title: "ダークモードのトークン切替",
        source: `@media (prefers-color-scheme: dark) {
  :root { --color-bg-base: #0f1419; --color-ink: #f2f4f8; }
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Xcode Accessibility Audit", "Asset Catalog"],
      impossibleReason: "Dynamic Color でコントラストが変わる組み合わせがある。",
      guardrails: [
        "Color(.success) などセマンティック色を使う。",
        "Label に systemImage を必ず付ける。",
      ],
      codeExample: {
        language: "swift",
        title: "StatusBanner",
        source: `Label(message, systemImage: kind.symbol)
  .foregroundStyle(kind.tint)
  .padding(12)
  .background(kind.tint.opacity(0.12), in: RoundedRectangle(cornerRadius: 8))`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Material color scheme"],
      impossibleReason: "Dynamic Color とカスタムブランド色の合成で意図とズレることがある。",
      guardrails: [
        "MaterialTheme.colorScheme の error / tertiary を役割固定で使う。",
        "トーストや Snackbar にアイコンを付ける。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の semantic 色",
        source: `Text("失敗しました", color = MaterialTheme.colorScheme.error)
Icon(Icons.Default.Error, contentDescription = null, tint = MaterialTheme.colorScheme.error)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "ベース60%はページ背景、サブ30%はカード面、アクセント10%は主 CTA に配分する。",
        "リンク色とエラー色を混同しない。",
      ],
      constraints: [
        "グラデーション.hero 上の文字は専用 on-image トークンを使う。",
      ],
      interactions: [
        "hover で色だけ変えるリンクは focus とセットで確認する。",
      ],
      detectionNotes: "axe-core contrast と prefers-color-scheme 別スナップショット。",
      sourceIds: ["wcag-contrast-minimum", "wcag-use-of-color", "material-3"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "チップと主ボタン以外にブランド強色を広げない。",
        "屋外でも読めるコントラストを本文に優先する。",
      ],
      constraints: [
        "OLED 黒背景では薄いグレーでもコントラスト不足になりやすい。",
      ],
      interactions: [
        "選択中チップは色＋ラベルで状態を示す。",
      ],
      detectionNotes: "390px と dark mode の axe 走査。",
      sourceIds: ["wcag-contrast-minimum", "wcag-use-of-color", "nng-visual-hierarchy"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "system fill / semantic 色を使い、カスタム RGB を散らさない。",
        "ダークモードは Increase Contrast 設定も確認する。",
      ],
      constraints: [
        "鮮やかなアクセントは白文字とのペアで検証する。",
      ],
      interactions: [
        "UIKit / SwiftUI どちらも Label + symbolImage を状態に使う。",
      ],
      detectionNotes: "Accessibility Inspector のコントラスト計測。",
      sourceIds: ["apple-hig-accessibility", "wcag-contrast-minimum"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "colorScheme の surface / onSurface / error を役割固定で使う。",
        "カラーベン図で緑赤だけの区別をしない。",
      ],
      constraints: [
        "Dynamic Color オン時も error container のコントラストを確認する。",
      ],
      interactions: [
        "Snackbar に action とアイコンを併載する。",
      ],
      detectionNotes: "Accessibility Scanner と Compose semantics。",
      sourceIds: ["material-3-accessibility", "android-a11y-apps", "wcag-use-of-color"],
    },
  },
  checklist: [
    "アクセントカラーは、本当に目立たせたい操作や状態だけに使われているか。",
    "成功・警告・エラーの色は、画面をまたいで同じ意味で使われているか。",
    "状態を色だけで伝えていないか。ライトとダークの両方で、文字のコントラストは足りているか。",
  ],
  relatedThemeIds: ["01", "04", "17", "06"],
  sourceIds: ["wcag-contrast-minimum", "wcag-use-of-color", "material-3", "apple-hig-accessibility"],
} satisfies CompleteTheme;