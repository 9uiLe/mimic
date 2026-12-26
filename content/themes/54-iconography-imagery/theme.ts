import type { CompleteTheme } from "../../../schema/theme";

const SWIFT_MEDIA = `struct AppIcon: View {
    let systemName: String
    let active: Bool

    var body: some View {
        Image(systemName: active ? "\\(systemName).fill" : systemName)
            .font(.system(size: 20, weight: .medium))
            .frame(width: 24, height: 24)
            .accessibilityHidden(true)
    }
}

struct Thumbnail16x9<Content: View>: View {
    @ViewBuilder let image: () -> Content
    var body: some View {
        Color.clear
            .aspectRatio(16 / 9, contentMode: .fit)
            .overlay(image().scaledToFill())
            .clipped()
            .overlay(
                RoundedRectangle(cornerRadius: 8)
                    .strokeBorder(.primary.opacity(0.08), lineWidth: 1)
            )
    }
}`;

export const theme = {
  id: "54",
  slug: "54-iconography-imagery",
  status: "complete",
  category: "visual-brand",
  title: {
    ja: "アイコン・写真・メディアの設計",
    en: "Iconography & Imagery",
  },
  summary:
    "アイコンと写真の役割、切り抜き、代替テキスト、密度を体系化する。1ファミリーの線幅統一、ラベル併記、固定縦横比とフォールバックで継ぎ接ぎ感と崩れを防ぐ。",
  tldr: {
    lead: "アイコンは文字と同じ1ファミリーとして揃え、写真はどんな素材が来ても崩れない枠を先に設計する",
    body: "Lucide / SF Symbols / Material Symbols など1セットに統一し、24px 光学グリッドと stroke 帯を揃える。検索・閉じる・戻る以外はラベル併記。写真は aspect-ratio と cover、内側 1px ヘアライン、欠損時イニシャルまで含めて設計する。",
  },
  sharedPrinciples: [
    "画面内アイコンは1ファミリー・同一 stroke スケール・24px 光学ボックスに収める。",
    "汎用記号以外をアイコン単体にしない。日本語ラベルか明確な文脈を併記する。",
    "選択状態は色だけでなく Filled / Outlined の密度差でも伝える。",
    "サムネ・アバターは縦横比固定、cover、薄い内側境界、フォールバックをセットで実装する。",
  ],
  termIds: [
    "optical-icon-keyline-grid",
    "icon-filled-outlined-states",
    "icon-stroke-weight-scale",
    "media-aspect-object-fit",
    "media-inner-hairline",
    "media-focal-point-crop",
    "media-graceful-imagery-fallback",
  ],
  demos: [
    {
      id: "iconography-nav",
      title: "具体例① アイコンの線幅・状態・ラベル併記",
      caption:
        "下部ナビを Before / After で切り替え、線幅の不揃いとラベルなしの曖昧さがどう解消されるか確認できます。",
      file: "demos/IconographyNavDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "imagery-media",
      title: "具体例② 画像の縦横比・内側境界・フォールバック",
      caption:
        "縦横比の違う素材と画像欠損が来たとき、16:9 固定とイニシャルフォールバックで一覧が安定する例です。",
      file: "demos/ImageryMediaDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "別ソースのアイコン混在で線幅がバラバラになり継ぎ接ぎ感が出る。アイコン単体では初見ユーザーが意味を推測する。本番データの縦長・白背景・404 で一覧が崩れる。",
    cognitiveOrStructural:
      "人はフォントの太さが混在するノイズと同様に、異なる stroke のアイコンを無意識に検出する。写真は比率が揃わないとスクロール中のリズムが壊れる。",
    whyItSolves:
      "ファミリー統一・光学グリッド・ラベル併記で意味負荷を下げ、aspect-ratio とフォールバックでデータ品質に依存しない枠を作る。",
    practicalPrinciples:
      "許可ライブラリリスト、Image ラッパー必須引数（ratio, alt, fallback）、タブは常に icon+label。",
  },
  engineering: {
    conclusion:
      "ライブラリ統一・stroke/viewBox・aspect-ratio・accessible name は Lint と型でほぼ自動化できる。比喩の妥当性と構図は人が見る。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "アイコンライブラリの統一",
        detect: "possible",
        autofix: "partial",
        tools: ["eslint no-restricted-imports", "SwiftLint"],
        notes: "混在 import を禁止。",
      },
      {
        target: "SVG viewBox 24 と stroke-width",
        detect: "possible",
        autofix: "partial",
        tools: ["SVGO CI", "カスタムテスト"],
        notes: "カスタム SVG のみ対象。",
      },
      {
        target: "aspect-ratio / fallback 必須",
        detect: "possible",
        autofix: "partial",
        tools: ["Image ラッパー型", "Playwright CLS"],
        notes: "未指定を型エラーに。",
      },
      {
        target: "alt / aria-label / contentDescription",
        detect: "possible",
        autofix: "partial",
        tools: ["jsx-a11y", "axe-core"],
        notes: "空文字を拒否。",
      },
      {
        target: "アイコンの比喩が初見で伝わるか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザビリティテスト"],
        notes: "迷ったらラベル併記ルール。",
      },
      {
        target: "トリミングで被写体が切れないか",
        detect: "partial",
        autofix: "impossible",
        tools: ["顔認識クロップ", "目視"],
        notes: "商品・料理は人手確認。",
      },
    ],
    rootCauses: [
      "素材サイトや古い画面からアイコンを拾うとファミリーが混在する。",
      "モックの均一な写真だけで設計すると本番で比率が崩れる。",
      "アクセシビリティ名称を後付けにすると漏れが出る。",
    ],
    realisticApproach:
      "ラッパーコンポーネントと import 禁止で幾何と名前を CI に載せ、比喩と構図は UX レビューと少数ユーザーテストで確認する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["eslint", "Playwright", "axe-core"],
      impossibleReason: "hover ツールチップだけではモバイル同等の明瞭さにならない。",
      guardrails: [
        "Icon コンポーネントで size 24 と stroke token のみ許可。",
        "ResponsiveImage で ratio + alt + fallback 必須。",
      ],
      codeExample: {
        language: "html",
        title: "16:9 サムネと代替テキスト",
        source: `<figure class="thumb-16x9">
  <img src="…" alt="記事Aの料理写真" width="640" height="360" loading="lazy" />
</figure>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "axe"],
      impossibleReason: "4タブ日本語ラベルの折り返しは文面次第。",
      guardrails: ["タブは icon + 短い日本語ラベル。", "390px で nowrap と min-width 44px。"],
      codeExample: {
        language: "css",
        title: "固定比率と内側ヘアライン",
        source: `.thumb {
  aspect-ratio: 16 / 9;
  object-fit: cover;
  box-shadow: inset 0 0 0 1px var(--color-line);
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftLint", "Accessibility Audit"],
      impossibleReason: "Dynamic Type 後のタブラベル省略は画面次第。",
      guardrails: ["AppIcon 24pt ボックスと .fill 切替。", "Thumbnail16x9 ラッパー必須。"],
      codeExample: {
        language: "swift",
        title: "AppIcon と Thumbnail16x9",
        source: SWIFT_MEDIA,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["detekt", "Compose UI Test"],
      impossibleReason: "Material Dynamic Color と写真色の合成。",
      guardrails: [
        "Icon Modifier.size(24.dp) と単一 Symbol スタイル。",
        "Coil で Crop + placeholder/error Surface。",
      ],
      codeExample: {
        language: "kotlin",
        title: "16:9 AsyncImage ラッパー",
        source: `@Composable
fun Thumbnail16x9(model: Any?, contentDescription: String?) {
    AsyncImage(
        model = model,
        contentDescription = contentDescription,
        modifier = Modifier.aspectRatio(16f / 9f).fillMaxWidth(),
        contentScale = ContentScale.Crop,
    )
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "hover ツールチップは補助。ラベルまたは見出しで意味を固定。",
        "srcset で解像度を配る。",
      ],
      constraints: ["白背景 JPG にヘアラインなしを量産しない。"],
      interactions: ["キーボードフォーカスでアイコン＋ラベルが読める。"],
      detectionNotes: "1280px で icon-nav デモを axe。",
      sourceIds: ["mdn-object-fit", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: ["4タブ日本語を 390px で nowrap。", "CLS ゼロを width/height + ratio で担保。"],
      constraints: ["アイコン単体タブを増やさない。"],
      interactions: ["タップ 44px 以上。"],
      detectionNotes: "390×844 light/dark で imagery-media グリッド計測。",
      sourceIds: ["wcag-target-size-minimum", "mdn-aspect-ratio"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: ["SF Symbols + TabView 標準の icon+label。", "AsyncImage failure UI 必須。"],
      constraints: ["accessibilityHidden とラベル重複を整理。"],
      interactions: ["VoiceOver でタブ名が読める。"],
      detectionNotes: "Thumbnail16x9 スナップショット。",
      sourceIds: ["apple-hig", "apple-hig-accessibility"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: ["Material Symbols 1スタイル。", "NavigationBar contentDescription。"],
      constraints: ["壊れた画像アイコンを本番で出さない。"],
      interactions: ["TalkBack でラベル読み上げ。"],
      detectionNotes: "Compose UI Test で 16:9 aspectRatio。",
      sourceIds: ["material-3", "android-a11y-apps"],
    },
  },
  checklist: [
    "すべてのアイコンが1ファミリー・同じ stroke・24px 基準で揃っているか。",
    "検索・閉じる・戻る以外に日本語ラベルまたは明確な文脈があるか。",
    "写真・サムネに縦横比固定、内側境界、読み込み失敗フォールバックがあるか。",
  ],
  relatedThemeIds: ["49", "11", "26", "27", "53"],
  sourceIds: [
    "mdn-aspect-ratio",
    "mdn-object-fit",
    "mdn-img-alt",
    "optical-sizing-icon-design",
    "wcag-name-role-value",
    "material-3",
  ],
  designEngineering: {
    verdict:
      "光学グリッド・stroke・aspect-ratio・代替名は型と式で固定できる。比喩とトリミング構図は人が判断する。",
    summary:
      "光学ボックス 24×24、stroke 帯 1.5〜2px、thumb 比率 r:w/h、object-fit cover、内側境界 opacity 0.06〜0.10、focal (x,y)∈[0,1]²。",
    formalizableShare: 0.68,
    definitions: [
      { term: "G_optical", meaning: "24×24px キーライン内の描画領域。" },
      { term: "s_stroke", meaning: "線画アイコンの stroke-width。ファミリーで1値（例 1.75px）。" },
      { term: "r_aspect", meaning: "メディア枠の縦横比。一覧では 16:9 など1値に固定。" },
      { term: "focal", meaning: "object-position の正規化座標 (x,y)。顔中心など。" },
    ],
    codeExample: {
      language: "typescript",
      title: "アイコン光学枠とメディア枠",
      source: `const OPTICAL_BOX = 24;
const STROKE_TOKEN = 1.75;

const mediaFrame = (ratio: number) => ({
  aspectRatio: ratio,
  objectFit: "cover" as const,
  innerHairline: "inset 0 0 0 1px var(--color-line)",
});

const focalPosition = (x: number, y: number) =>
  \`\${Math.min(1, Math.max(0, x)) * 100}% \${Math.min(1, Math.max(0, y)) * 100}%\`;`,
    },
    boundary: {
      computable: [
        "viewBox 0 0 24 24",
        "stroke-width 許可1値",
        "aspect-ratio 必須",
        "alt / contentDescription 非空",
        "インナーヘアライン opacity 帯",
      ],
      tunable: ["stroke 1.5 vs 1.75", "16:9 vs 4:3 の一覧比率"],
      humanJudgment: ["機能とアイコン比喩の一致", "人物以外の被写体トリミング", "和文ラベルの語感"],
    },
    lanes: {
      "web-desktop": {
        notes: "ResponsiveImage ラッパー",
        formula: "height = width / r_aspect; object-fit: cover",
      },
      "web-mobile": {
        notes: "タブ nowrap + min 44px",
        formula: "label max 4 全角; white-space: nowrap",
      },
      ios: {
        notes: "24pt frame + scaledToFill",
        formula: "frame 24×24; aspectRatio 16/9",
      },
      android: {
        notes: "24.dp Icon + Coil Crop",
        formula: "Modifier.size(24.dp); ContentScale.Crop",
      },
    },
  },
} satisfies CompleteTheme;
