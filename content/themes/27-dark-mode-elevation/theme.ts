import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "27",
  slug: "27-dark-mode-elevation",
  status: "complete",
  category: "visual-brand",
  title: { ja: "ダークモードとエレベーション設計", en: "Dark Mode & Elevation" },
  summary:
    "単純な白黒反転がなぜ破綻するのかを理解し、面輝度の段階と彩度調整・セマンティックトークンによる破綻しないダークモード設計を学ぶ。",
  tldr: {
    lead: "ダークモードは『色の反転』ではなく『光と奥行きの再設計』",
    body: "暗い背景ではドロップシャドウがほとんど見えない。手前の面ほど少しずつ明るくする Elevation、1px の繊細なボーダー、ハレーションを起こさないテキスト階層と低彩度アクセントを組み合わせるのが標準手法。",
  },
  sharedPrinciples: [
    "Base → Subtle → Elevated の3段階で面輝度を上げ、影だけに頼らない。",
    "テキストは primary / secondary / tertiary に分け、純白 on 純黒を避ける。",
    "画面コードに Hex や .white / .black を書かず、役割トークンだけを参照する。",
    "アイコン・ロゴ・写真は両モードで視認性を確認する。",
  ],
  termIds: [
    "darkmode-elevation",
    "darkmode-halation",
    "darkmode-desaturation",
    "darkmode-ios-semantic",
    "darkmode-semantic-tokens",
    "darkmode-hairline-border",
  ],
  demos: [
    {
      id: "dark-elevation",
      title: "具体例：3層サーフェスの Before / After",
      caption:
        "単純反転・同輝度と段階的エレベーションを切り替え、カードが手前にあるか比較できます。",
      file: "demos/DarkElevationDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ライトモードではドロップシャドウだけでカードの前後が伝わるが、ダークでは黒い影が溶け、モーダルやカードが背景と同化する。",
    cognitiveOrStructural:
      "暗所では瞳孔が開き、過剰な白文字や高彩度原色がにじみやすい（ハレーション）。脳は明るい面を手前にあると解釈する。",
    whyItSolves: "面輝度の段階とテキスト階層を揃えると、影に頼らず Z 軸と視認性を両立できる。",
    practicalPrinciples:
      "色指定はすべてトークン層に集約し、画像やアイコンも暗背景で沈まないか必ず両モードで確認する。",
  },
  engineering: {
    conclusion:
      "ハードコード色とコントラスト比違反は自動検知できるが、面の奥行きバランスと美しい彩度調整は機械修正できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "Color.white / Hex 直書きの混入",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "SwiftLint custom_rules"],
        notes: "セマンティックトークン以外を禁止できる。",
      },
      {
        target: "ダーク時のテキスト・コントラスト比（WCAG AA）",
        detect: "possible",
        autofix: "impossible",
        tools: ["トークン JSON 相対輝度計算", "axe-core"],
        notes: "比は計算できるが自動変色は階層を壊す。",
      },
      {
        target: "ライト/ダーク両モードの視覚退行",
        detect: "possible",
        autofix: "impossible",
        tools: ["Playwright", "swift-snapshot-testing"],
        notes: "スナップショットで退行を検知。",
      },
      {
        target: "ハレーション感・画像との馴染み",
        detect: "impossible",
        autofix: "impossible",
        tools: ["OLED 実機レビュー"],
        notes: "知覚コントラストは数値化しきれない。",
      },
    ],
    rootCauses: [
      "単純な明度反転では影の消失・彩度の眩しさ・Elevation の逆転を解決できない。",
      "OLED と LCD、屋内と屋外で同じトークンでも知覚コントラストが変わる。",
      "透過 PNG の黒ロゴが暗背景で消える問題は静的色チェックだけでは拾いにくい。",
    ],
    realisticApproach:
      "Lint とトークン CI で直書き色とコントラスト下限を守り、3段階の面輝度差はダーク専用スナップショットと実機でレビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Stylelint", "Playwright", "axe-core"],
      impossibleReason: "「沈みすぎず白浮きしすぎない」輝度差は美的判断が要る。",
      guardrails: [
        "prefers-color-scheme: dark で別トークンセットを読み込む。",
        "box-shadow だけでカードを浮かせない。border と surface 段階を併用する。",
      ],
      codeExample: {
        language: "css",
        title: "Web のセマンティックサーフェス",
        source: `:root[data-color-scheme="dark"] {
  --surface-base: var(--color-gray-950);
  --surface-subtle: var(--color-gray-900);
  --surface-elevated: var(--color-gray-850);
  --text-secondary: var(--color-gray-400);
}
.card-elevated {
  background: var(--surface-elevated);
  border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent);
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Playwright 390px", "Lighthouse", "Stylelint"],
      impossibleReason: "屋外の日差し下でのコントラストは端末と環境に依存する。",
      guardrails: [
        "OLED 想定で pure black 背景を避け、完全黒ロゴにダーク用アセットを用意する。",
        "ボトムシートは base より一段明るい subtle/elevated を使う。",
      ],
      codeExample: {
        language: "css",
        title: "モバイル Web のヘアライン",
        source: `@media (prefers-color-scheme: dark) {
  .sheet {
    background: var(--surface-elevated);
    border-top: 1px solid color-mix(in srgb, #fff 12%, transparent);
  }
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["SwiftLint", "Xcode Asset Catalog", "snapshot dark"],
      impossibleReason: "Elevated シート時の一段明るさは文脈で調整する。",
      guardrails: [
        "Color(.systemBackground) 系を使い、アプリ内で .white を書かない。",
        "シート表示時は elevated セマンティック色を選ぶ。",
      ],
      codeExample: {
        language: "swift",
        title: "SurfaceLevel で生 Color を封じる",
        source: `enum SurfaceLevel { case base, subtle, elevated }

extension View {
  func surface(_ level: SurfaceLevel) -> some View {
    background(level.background)
      .overlay(RoundedRectangle(cornerRadius: 12).stroke(.primary.opacity(0.08), lineWidth: 1))
  }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Material colorScheme", "Compose preview", "detekt"],
      impossibleReason: "Dynamic Color 適用後も面階層が残るかはブランド次第。",
      guardrails: [
        "surfaceContainer / surfaceContainerHigh など M3 の容器ロールを使う。",
        "影の elevation.dp だけでなく tonal elevation を優先する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の容器トークン",
        source: `@Composable
fun ElevatedCard(content: @Composable () -> Unit) {
  Surface(
    color = MaterialTheme.colorScheme.surfaceContainerHigh,
    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    content = content,
  )
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "CSS 変数でライト/ダークの対応表を1か所に集約する。",
        "hover でだけ明るくするのではなく、常時分かる面階層を持つ。",
      ],
      constraints: [
        "コーディング上の color-mix はトークン層に限定し、コンポーネントへ漏らさない。",
        "グラフやコードハイライトもダークパレットを持つ。",
      ],
      interactions: [
        "フォーカスリングは暗背景でも WCAG コントラストを満たす。",
        "モーダル背面のスクリムは base より暗く、カードは elevated より明るくする。",
      ],
      detectionNotes:
        "Stylelint と Playwright の color-scheme: dark、axe でコントラストを検査する。",
      sourceIds: ["material-3-dark-theme", "material-3-elevation", "wcag-contrast-minimum"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "アドレスバーの明暗とアプリ surface を衝突させない。",
        "屋外でも secondary テキストが読める彩度に抑える。",
      ],
      constraints: [
        "viewport 上下のセーフエリアでも base 色が切れない。",
        "画像ベースのカードは暗モード用オーバーレイを用意する。",
      ],
      interactions: [
        "プルタブ付きボトムシートは elevated 面とヘアラインで縁取る。",
        "タップ時のリップルが面階層を潰さないコントラストにする。",
      ],
      detectionNotes: "390px ダークスナップショットと実機 OLED でハレーションを確認する。",
      sourceIds: ["material-3-dark-theme", "apple-hig-dark-mode", "wcag-contrast-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "systemBackground / secondarySystemBackground / tertiarySystemBackground に乗せる。",
        "シートとフルスクリーンカバーで Elevated バリアントを切り替える。",
      ],
      constraints: [
        "ライト用アセットカタログを反転コピーしない。ダーク専用セットを作る。",
        "UILabel の純白固定を避け、secondaryLabel を補助文に使う。",
      ],
      interactions: [
        "UIVisualEffectView のぼかし下でもカード境界が分かるよう stroke を足す。",
        "ダーク時のアクセントは彩度を落とした variant を使う。",
      ],
      detectionNotes: "Asset Catalog の Any/Dark ペアと dark スナップショットを CI に入れる。",
      sourceIds: ["apple-hig-dark-mode", "material-3-elevation", "wcag-contrast-minimum"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material 3 の surface 容器と outlineVariant で層を作る。",
        "ダークテーマでは tonal elevation を優先し、黒シャドウに依存しない。",
      ],
      constraints: [
        "Vector drawable の #000 固定は night リソースで置き換える。",
        "Dynamic Color 後も surfaceContainer 段階が残るようロールを割り当てる。",
      ],
      interactions: [
        "ModalBottomSheet のドラッグハンドル周りにも subtle 背景を敷く。",
        "選択状態は高彩度の代わりに明度差で示す。",
      ],
      detectionNotes: "Compose Preview (uiMode=night) と Lint で直書き色を落とす。",
      sourceIds: ["material-3-dark-theme", "material-3-elevation", "android-a11y-apps"],
    },
  },
  checklist: [
    "ダークでモーダル・シート・カードが背面と分離し、面輝度差または1pxボーダーで境界が分かるか。",
    "画面コードに .white / .black / Hex 直書きがなく、役割ベースのセマンティックトークンだけか。",
    "ロゴ・アイコン・アクセントが暗背景で沈んだり眩しすぎたりしていないか。",
  ],
  relatedThemeIds: ["05", "15", "18", "37"],
  sourceIds: [
    "material-3-dark-theme",
    "material-3-elevation",
    "apple-hig-dark-mode",
    "wcag-contrast-minimum",
  ],
} satisfies CompleteTheme;
