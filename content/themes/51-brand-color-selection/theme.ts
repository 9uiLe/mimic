import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "51",
  slug: "51-brand-color-selection",
  status: "complete",
  category: "visual-brand",
  title: {
    ja: "ブランドカラーの決め方",
    en: "Brand Color Selection",
  },
  summary: "ブランドの役割と制約から、使う色と使わない色を先に決める。",
  tldr: {
    lead: "ブランド色は好みで選ばない。人格、競合、UI実用性、明度と彩度の順に絞る",
    body: "形容詞3語の人格、競合の色相マップ、コントラストと状態色との色相差の門、最後に OKLCH で L・C を落ち着かせる。テーマ38は決まった色の 60-30-10 展開を扱い、ここではパレット前の1色を決める。",
  },
  sharedPrinciples: [
    "色の議論の前にブランドパーソナリティを3語に書く。",
    "競合のメイン色相を並べ、同系に乗るか空白で差別化するかを決める。",
    "候補はボタン・状態バッジ・アイコンに当て、コントラスト 4.5:1 と |ΔH|≥25° を満たさなければ落とす。",
    "色相を残し L 0.48〜0.62・C 0.12〜0.19 に収めてからテーマ38のランプ展開へ渡す。",
  ],
  termIds: [
    "brand-color-selection",
    "brand-personality",
    "competitor-color-audit",
    "semantic-color-collision",
    "ui-practicality-gate",
    "oklch-calibration",
    "color-psychology-cultural",
  ],
  demos: [
    {
      id: "brand-color-selection",
      title: "具体例：ブランドカラー決定シミュレーター",
      caption:
        "Before は好みで純黄か純赤を選んだ状態、After は手順で色相を決め、明度と彩度を調整した状態です。同じボタン、状態バッジ、ホーム画面のアイコンで比べられます。",
      file: "demos/BrandColorSelectionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "brand-color-scenarios",
      title: "具体例：4ステップのシナリオ切り替え",
      caption:
        "同じ4ステップでも、人格と競合が違えば残る色は変わります。シナリオを切り替えて、絞り込みの理由を比べられます。",
      file: "demos/BrandColorScenarioDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "好きな純黄や純赤は鮮やかでも、白ラベルが読めない、エラーや警告と同系に見える、ホーム画面で埋もれるなど後から破綻する。",
    cognitiveOrStructural:
      "「この青が好き」では合意できない。「誠実・知的・堅実」なら候補が人格から外れていないか言葉で確かめられる。実用性の門は下流 UI を壊す種を先に落とす。",
    whyItSolves:
      "人格→競合→実用性→OKLCH 調整の順は、議論の土台と棄却基準を先に固定する。種の色が健全ならテーマ38の配分とランプが効く。",
    practicalPrinciples:
      "差別化は門を通った候補の中で行う。信頼が先のカテゴリでは珍しい色相だけで勝とうとしない。",
  },
  engineering: {
    conclusion:
      "色相と人格の適合は人が担う。候補のコントラスト、L/C 範囲、色相差、色覚シミュレーションは CI で自動化できる。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "白ラベルとのコントラスト比",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core", "単体テスト contrastRatio"],
        notes: "4.5:1 は計算できる。寄せ方はブランド判断。",
      },
      {
        target: "OKLCH の L・C 安全域",
        detect: "possible",
        autofix: "partial",
        tools: ["トークン Lint", "XCTest / JUnit"],
        notes: "L 0.48〜0.62、C 0.12〜0.19 を CI で落とせる。",
      },
      {
        target: "状態色との色相差 |ΔH|",
        detect: "possible",
        autofix: "impossible",
        tools: ["hueDistance 単体テスト"],
        notes: "25° 未満は棄却できる。意図的例外は記録が必要。",
      },
      {
        target: "色覚多様性での区別",
        detect: "partial",
        autofix: "impossible",
        tools: ["色覚シミュレーション"],
        notes: "見え方は再現できるが許容は用途次第。",
      },
      {
        target: "ブランド人格との適合",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ステークホルダーレビュー"],
        notes: "3語の人格と印象は事業意図に依存する。",
      },
      {
        target: "競合との位置取り",
        detect: "impossible",
        autofix: "impossible",
        tools: ["戦略判断"],
        notes: "同系に乗るか空白を取るかは信頼と差別化の優先による。",
      },
    ],
    rootCauses: [
      "文化・業界・直前の文脈で色の意味が変わり、固定対応表では判定できない。",
      "競合密集だけでは同系に乗るべきか外すべきか逆転する。",
      "自動で色相をずらすと別画面の一貫性が崩れることがある。",
    ],
    realisticApproach:
      "候補が決まったらコントラスト・L/C・|ΔH| を CI に載せ、人格と競合戦略はドキュメントとレビューで残す。",
  },
  checklist: [
    "決定理由が好みではなく、人格3語・競合色相・実用性テストに結びついているか。",
    "エラー・警告・成功と |ΔH|≥25°、白ラベル 4.5:1 以上を満たすか。",
    "明るい面・暗い面・アイコンで成立し L/C が安全域か。展開はテーマ38で行う。",
  ],
  relatedThemeIds: ["05", "17", "38"],
  sourceIds: [
    "wcag-contrast-minimum",
    "wcag-use-of-color",
    "mdn-oklch",
    "material-3-color",
    "w3c-wcag-contrast-enhanced",
  ],
} satisfies CompleteTheme;
