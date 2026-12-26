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
        "好みの純色 Before と手順で調整した After、シナリオ別の4ステップ、制約チェックリストで選色の門を体験できます。",
      file: "demos/BrandColorSelectionDemo.tsx",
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
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["schema/tokens.ts の輝度・コントラスト検証", "axe-core"],
      impossibleReason: "どの人格を名乗るかはプロダクトの約束に依存する。",
      guardrails: [
        "brand シードを tokens.json に1つだけ置き、採用前に contrastRatio を自動テストする。",
        "error / warning / success シードとの OKLCH 色相をテストで比較する。",
      ],
      codeExample: {
        language: "typescript",
        title: "候補色のコントラストと色相差",
        source: `import { contrastRatio, oklchLightness } from "../../../schema/tokens";
const brand = "oklch(0.52 0.15 258)";
const onWhite = contrastRatio(brand, "oklch(0.99 0 0)");
if (onWhite < 4.5) throw new Error("brand fails AA on white");`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright + axe", "モバイル Safari の実機確認"],
      impossibleReason: "屋外での視認性の好みは機械には決められない。",
      guardrails: [
        "ホーム画面用 60px アイコンを候補色で描き、隣接アイコンとの分離を目視する。",
        "純黄・純赤のような高彩度候補は門で棄却する。",
      ],
      codeExample: {
        language: "css",
        title: "候補を CTA に当てる smoke テスト用",
        source: `.candidate-cta { background: var(--brand-candidate); color: var(--color-on-accent); }
/* CI で computed contrast を測定 */`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["XCTest", "Swift で OKLCH → 輝度変換", "Accessibility Inspector"],
      impossibleReason: "App Icon の文化的な読みは地域ごとに異なる。",
      guardrails: [
        "BrandColorGateTests で contrastRatio と hueDistance を XCTest 化する。",
        "人格・競合はテスト対象外とし、コメントで決定理由を残す。",
      ],
      codeExample: {
        language: "swift",
        title: "実用性の門（抜粋）",
        source: `XCTAssertGreaterThanOrEqual(contrastRatio(candidate, white), 4.5)
XCTAssertGreaterThanOrEqual(hueDistance(brand.h, error.h), 25)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["JUnit", "Material ThemeBuilder", "Accessibility Scanner"],
      impossibleReason: "Play ストア掲載画像の印象はマーケ判断。",
      guardrails: [
        "seedColor 候補を Theme プレビューで error と並べて視認する。",
        "L/C 範囲外の seed はビルドを落とす Lint を足す。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose で候補を試す",
        source: `val scheme = lightColorScheme(primary = BrandCandidate)
Button(onClick = {}, colors = ButtonDefaults.buttonColors(containerColor = scheme.primary))`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "Figma やコードの1色ではなく、採用理由（人格・競合・門）を ADR に書く。",
        "tokens.json 更新前に contrast と ΔH テストを必ず通す。",
      ],
      constraints: ["B2B とコンシューマで同じ色相でも L/C が変わる場合がある。"],
      interactions: ["キーボード操作でも候補 CTA と error 表示が混同しない。"],
      detectionNotes: "CI の単体テストと axe-core で門を再現する。",
      sourceIds: ["wcag-contrast-minimum", "mdn-oklch", "w3c-wcag-contrast-enhanced"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "PWA アイコンとスプラッシュに候補を早い段階で当てる。",
        "警告色との衝突は黄色候補で特に起きやすい。",
      ],
      constraints: ["OLED 黒背景と並べたときの視認性を確認する。"],
      interactions: ["片手で押す主 CTA が error と同色に見えない。"],
      detectionNotes: "Playwright 390px で CTA と alert の色差をスクリーンショット比較する。",
      sourceIds: ["wcag-use-of-color", "wcag-contrast-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "App Icon の前景と背景に候補を適用し、ホーム画面のサムネイルで確認する。",
        "SF Symbols の .multicolor との干渉を避ける。",
      ],
      constraints: ["ライト／ダーク両方の Icon 弁を審査する。"],
      interactions: ["destructive ボタンと brand tint が同色にならない。"],
      detectionNotes: "XCTest の数式門と TestFlight スクリーンショットを併用する。",
      sourceIds: ["apple-hig", "wcag-contrast-minimum", "mdn-oklch"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Adaptive Icon の前景・背景レイヤーに候補を配置して密集アイコン列で試す。",
        "Material error / primary の ΔH を単体テストする。",
      ],
      constraints: ["Dynamic color 有効時もブランド seed を上書きできる設計にする。"],
      interactions: ["Snackbar の action と FAB が同色にならない。"],
      detectionNotes: "JUnit と Accessibility Scanner で門を回す。",
      sourceIds: ["material-3-color", "android-compose-a11y", "wcag-use-of-color"],
    },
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
