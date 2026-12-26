import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "16",
  slug: "16-component-api",
  status: "complete",
  category: "components-craft",
  title: { ja: "コンポーネント設計とAPI境界", en: "Component API Boundaries" },
  summary:
    "UI コンポーネントの引数を「見た目のフラグ」ではなく「意味論的バリアント」で制約し、一貫性と保守性を守る設計原則を学びます。",
  tldr: {
    lead: "良いコンポーネント API は「不正な見た目をそもそも表現できない」",
    body: "isRed や isOutline のような Boolean フラグを足し続けると組み合わせが爆発し、デザインシステム外の UI が量産されます。enum で役割ベースのバリアントに絞り、API 境界を明確に引くことが要です。",
  },
  sharedPrinciples: [
    "見た目（isRed）ではなく意味（destructive）で命名する。",
    "排他的な状態は必ず enum にまとめる。",
    "1画面だけの例外のために共通コンポーネントへフラグを足さない。",
    "Figma の Variant 設計とコードの props を1対1で揃える。",
  ],
  termIds: [
    "boolean-explosion",
    "semantic-variants",
    "illegal-states-unrepresentable",
    "composition-slots",
    "escape-hatch",
    "component-api-surface",
    "prop-explosion",
  ],
  demos: [
    {
      id: "button-variant",
      title: "具体例：Boolean 爆発 vs 意味論的バリアント",
      caption:
        "isOutline と isFilled の矛盾を再現する Before と、role × size だけが許される After を切り替えて比較できます。",
      file: "demos/ButtonVariantDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "新画面ごとに isRed や isOutline を足すと、ボタン1つに多数のフラグが付き、誰も全容を把握できず既存画面を壊さず修正できなくなります。",
    cognitiveOrStructural:
      "自由すぎる API は使う人ごとに微妙に異なる UI を生みます。Figma の Component Properties とコードの enum を一致させると、デザイン意図が型の制約になります。",
    whyItSolves:
      "許可されたバリアント（例: 3 role × 2 size）だけをテストすればよく、デザイン刷新時も利用側の画面コードを壊さずコンポーネント内部の更新で全画面を更新できます。",
    practicalPrinciples:
      "Boolean は3個以下を上限の目安にし、増えたら enum へ統合する。エスケープハッチは厳格に管理する。拡張は Slot で行う。",
  },
  engineering: {
    conclusion:
      "不正な組み合わせと Boolean 過多は型と Lint で100%検知できるが、共通化と分離の境界設計は自動化できない。",
    detectability: "possible",
    autofix: "impossible",
    checks: [
      {
        target: "不正なバリアント組み合わせの呼び出し",
        detect: "possible",
        autofix: "impossible",
        tools: ["TypeScript", "Swift enum", "Zod discriminated union"],
        notes: "コンパイルエラーで防げる。",
      },
      {
        target: "Boolean 引数の過剰増加",
        detect: "possible",
        autofix: "impossible",
        tools: ["ESLint カスタムルール", "SwiftLint"],
        notes: "Bool パラメータ上限を検査できる。",
      },
      {
        target: "全バリアントの視覚リグレッション",
        detect: "possible",
        autofix: "impossible",
        tools: ["Storybook", "Snapshot テスト", "Preview の CaseIterable"],
        notes: "enum を回して全パターンを自動生成できる。",
      },
      {
        target: "共通化 vs 分離の API 境界設計",
        detect: "impossible",
        autofix: "impossible",
        tools: ["アーキテクチャレビュー"],
        notes: "進化の方向が違うカードを誤統合しない判断が必要。",
      },
    ],
    rootCauses: [
      "コードの類似度だけでは「商品カード」と「お知らせカード」を分けるべきか判別できない。",
      "isRed を destructive にするか warning にするかは UX 意図の理解が不可欠。",
      "Slot で開く場所と固定すべき場所はプロダクトフェーズに依存する。",
    ],
    realisticApproach:
      "API 表面は型で不正状態を排除し、スナップショットで許可バリアントを固定する。境界の見極めはレビューで行う。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "possible",
      autofix: "impossible",
      tools: ["TypeScript", "ESLint", "Storybook test-runner"],
      impossibleReason: "1画面だけの例外を共通化するかはプロダクト判断。",
      guardrails: [
        "variant は string union または const object で定義し、style prop の無制限上書きを避ける。",
        "className マージは許可範囲を型で絞るか、エスケープハッチとしてドキュメント化する。",
      ],
      codeExample: {
        language: "typescript",
        title: "排他的な variant 型",
        source: `type ButtonProps = {
  role: "primary" | "secondary" | "destructive";
  size: "sm" | "md";
  children: React.ReactNode;
};`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "impossible",
      tools: ["TypeScript", "Playwright component tests"],
      impossibleReason: "タッチ向けの compact サイズを別コンポーネントにするかは文脈次第。",
      guardrails: [
        "role と size は Web デスクトップと同じ語彙を共有する。",
        "min-height 44px は size バリアント内部で保証する。",
      ],
      codeExample: {
        language: "typescript",
        title: "サイズは enum で閉じる",
        source: `const hitTarget = { sm: 44, md: 44 } as const satisfies Record<Size, number>;
const paddingInline = { sm: 8, md: 24 } as const satisfies Record<Size, number>;`,
      },
    },
    ios: {
      status: "applies",
      detect: "possible",
      autofix: "impossible",
      tools: ["Swift compiler", "SwiftLint", "SwiftUI Preview"],
      impossibleReason: "destructive と warning の切り分けはデータ破壊の有無など UX 意図が必要。",
      guardrails: [
        "ButtonStyle を role ごとに分け、矛盾する Bool を View に露出しない。",
        "HIG の borderedProminent 等は Semantic role にマップする。",
      ],
      codeExample: {
        language: "swift",
        title: "Role と Size を enum で表現",
        source: `enum Role { case primary, secondary, destructive }
enum Size { case sm, md }
struct ActionButton: View {
  let role: Role
  let size: Size
}`,
      },
    },
    android: {
      status: "applies",
      detect: "possible",
      autofix: "impossible",
      tools: ["Kotlin sealed class", "Compose UI Test", "Lint"],
      impossibleReason: "Material の TextButton と製品の secondary を同一 API にするかは設計判断。",
      guardrails: [
        "Modifier の無秩序な合成を避け、バリアントは Composable パラメータで渡す。",
        "Material 3 の Button / FilledTonalButton を role にマッピングする。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Sealed class でバリアント",
        source: `enum class ButtonRole { Primary, Secondary, Destructive }
enum class ButtonSize { Sm, Md }
@Composable
fun ActionButton(role: ButtonRole, size: ButtonSize, …)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "Props は意味論的バリアントとスロットに限定する。",
        "スタイルの無制限 override はエスケープハッチとして管理する。",
      ],
      constraints: [
        "isBlue のような見た目フラグを増やさない。",
        "矛盾する Bool の組み合わせを型で表現不能にする。",
      ],
      interactions: [
        "キーボード操作可能な button 要素を維持する。",
        "variant ごとにフォーカスリングが一貫する。",
      ],
      detectionNotes: "TypeScript の union と ESLint で Bool 引数数と style escape を検査する。",
      sourceIds: ["nng-heuristics", "apple-hig"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "タッチターゲットは size バリアント内部で保証する。",
        "デスクトップと同じ role 語彙を共有する。",
      ],
      constraints: [
        "1画面だけのために API を複雑化しない。",
        "destructive は誤タップを避ける見た目に固定する。",
      ],
      interactions: ["主要/副次/破壊的の役割が一目で分かる。", "タップ領域が role に依らず十分。"],
      detectionNotes: "コンポーネントテストで全 variant の hit region を計測する。",
      sourceIds: ["material-3", "nng-heuristics"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "SwiftUI の ButtonStyle / LabelStyle を role にマップする。",
        "ViewBuilder スロットで拡張し、巨大な単一 View を作らない。",
      ],
      constraints: [
        "isOutline と isFilled のような排他 Bool を同時に持たない。",
        "HIG のボタン階層と API の role を一致させる。",
      ],
      interactions: [
        "VoiceOver が role の意味を読み上げる。",
        "Dynamic Type でも size バリアントが最小高さを満たす。",
      ],
      detectionNotes: "Swift enum と Preview の CaseIterable で全組み合わせを網羅する。",
      sourceIds: ["apple-hig", "nng-heuristics"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Material 3 のボタン種別を Semantic role に対応づける。",
        "Composable のパラメータ数を抑え、スロットで拡張する。",
      ],
      constraints: [
        "Modifier チェーンで見た目を無限に上書きするパターンを避ける。",
        "全画面が依存する共通 API に画面専用フラグを足さない。",
      ],
      interactions: ["TalkBack が破壊的操作を適切に伝える。", "size が 48dp 下限を内部で守る。"],
      detectionNotes: "Kotlin enum と Paparazzi / screenshot で variant 網羅を自動化する。",
      sourceIds: ["material-3", "apple-hig"],
    },
  },
  checklist: [
    "新しい Bool 引数は既存引数と同時 ON で矛盾する見た目を生まないか（enum に統合できないか）。",
    "引数名が色や形ではなく意味・役割になっているか。",
    "1画面の例外のために共通コンポーネントの API を複雑にしていないか。",
  ],
  relatedThemeIds: ["01", "15", "17", "18"],
  sourceIds: ["apple-hig", "material-3", "nng-heuristics"],
} satisfies CompleteTheme;
