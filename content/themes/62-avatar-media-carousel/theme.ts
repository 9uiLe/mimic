import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "62",
  slug: "62-avatar-media-carousel",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "アバター・画像コンテナ・カルーセルの設計",
    en: "Avatar / Media / Carousel",
  },
  summary: "人物・画像枠・複数メディア送りを、欠けと操作の責任まで含めて設計する。",
  tldr: {
    lead: "メディア UI は比率の予約・失敗時の品格・次が見えるシグニファイアで決まる",
    body: "アバターは 1:1 と 3 段フォールバック、画像は aspect-ratio＋cover、カルーセルは Peek＋手動操作で発見性を担保する。",
  },
  sharedPrinciples: [
    "アバターは 1:1 固定と内側極薄ボーダー、画像→イニシャル→汎用アイコンの順でフォールバック。",
    "画像コンテナは読み込み前から aspect-ratio を予約して CLS をゼロにする。",
    "カルーセルは自動再生を避け、次カードを 12〜18% Peek 表示する。",
    "object-fit: cover で歪みを作らず、白画像は極薄枠で溶け込みを防ぐ。",
  ],
  termIds: [
    "avatar-fallback-stack",
    "aspect-ratio-media-container",
    "cls-cumulative-layout-shift",
    "carousel-peek-affordance",
    "cover-scale-object-fit",
  ],
  demos: [
    {
      id: "avatar-media-carousel",
      title: "具体例：Avatar / Media / Carousel の Before / After",
      caption:
        "アバター歪み・CLS・気づかれないカルーセルを、フォールバック・比率予約・Peek 設計と比較できます。",
      file: "demos/AvatarMediaCarouselDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "投稿画像は想定外比率・リンク切れ・白背景が必ず起き、高さ未予約はガタつきと誤タップを招く。100% 幅カルーセルは 2 枚目に気づけない。",
    cognitiveOrStructural:
      "正円と cover は識別の安定性、予約高さは空間記憶の維持、Peek は横スクロールのシグニファイアを視覚的に与える。",
    whyItSolves:
      "フォールバックと比率契約はデータ品質に依存せず品格を保ち、Peek とページ表示は探索コストを下げる。",
    practicalPrinciples:
      "AppAvatar 状態機械、MediaBox は H=W/R_aspect、Carousel は cardW=W_vp-pad-gap-peek。",
  },
  engineering: {
    conclusion:
      "歪み・CLS・壊れ画像・alt 欠落は検知可能。トリミングの意味判断とカルーセル採否は人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "画像 stretch 歪み",
        detect: "possible",
        autofix: "possible",
        tools: ["natural vs 描画比", "design:gate"],
        notes: "object-fit: cover へ修正可能。",
      },
      {
        target: "aspect-ratio / width+height 未指定",
        detect: "possible",
        autofix: "partial",
        tools: ["Lighthouse CLS", "Lint"],
        notes: "比率はデザイン選択。",
      },
      {
        target: "404 で壊れアイコン露出",
        detect: "possible",
        autofix: "possible",
        tools: ["E2E 画像ブロック"],
        notes: "イニシャルプレースホルダー検証。",
      },
      {
        target: "人物の頭が切れるトリミング",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ビジュアルレビュー"],
        notes: "被写体位置は画像理解が必要。",
      },
    ],
    rootCauses: ["object-position は写真ごとの判断。", "カルーセル vs 縦一覧は情報設計。"],
    realisticApproach: "比率とフォールバックをコンポーネントで固定し、焦点と構成はレビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "Lighthouse"],
      impossibleReason: "カルーセル vs リストの情報設計。",
      guardrails: ["img に width/height または aspect-ratio。", "カルーセルに前後ボタン（PC）。"],
      codeExample: {
        language: "css",
        title: "比率予約",
        source: `.media { aspect-ratio: 16 / 9; object-fit: cover; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "Peek 率 12 vs 18%。",
      guardrails: ["scroll-snap-type: x mandatory。", "prefers-reduced-motion で自動再生禁止。"],
      codeExample: {
        language: "css",
        title: "スナップ",
        source: `.strip { scroll-snap-type: x mandatory; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview"],
      impossibleReason: "AsyncImage ロード戦略。",
      guardrails: ["scaledToFill + clipped。", "scrollTargetBehavior(.viewAligned)。"],
      codeExample: {
        language: "swift",
        title: "AppAvatar",
        source: `AsyncImage(url:) { phase in ... }.clipShape(Circle())`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "HorizontalPager vs LazyRow。",
      guardrails: ["Coil ContentScale.Crop。", "contentPadding で Peek。"],
      codeExample: {
        language: "kotlin",
        title: "Crop",
        source: `AsyncImage(model, contentScale = ContentScale.Crop)`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "装飾画像は alt=''、アバターは名前を alt に。",
        "横スクロールに矢印ボタンを付ける。",
      ],
      constraints: ["トラックパッドだけでは Peek に気づきにくい。"],
      interactions: ["←/→ でスライド。", "画像 onError でフォールバック。"],
      detectionNotes: "CLS と naturalWidth/Height 比。",
      sourceIds: ["web-vitals-cls", "mdn-aspect-ratio", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["Peek 15% 前後。", "スナップで停止位置を固定。"],
      constraints: ["自動再生禁止。"],
      interactions: ["スワイプとドットで現在位置。"],
      detectionNotes: "390px で次カードの見え方。",
      sourceIds: ["web-vitals-cls", "wcag-target-size-minimum"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["1:1 Avatar + hairline。", "LazyHStack + viewAligned。"],
      constraints: ["Dynamic Type でイニシャルサイズ。"],
      interactions: ["VoiceOver で 1/4 読み上げ。"],
      detectionNotes: "fontSize=0.4×直径の一貫性。",
      sourceIds: ["apple-hig-accessibility", "apple-hig"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Circle clip + 1dp border。", "HorizontalPager Peek。"],
      constraints: ["48dp 操作目標。"],
      interactions: ["TalkBack でフォールバック状態。"],
      detectionNotes: "ContentScale.Crop の適用。",
      sourceIds: ["material-3-accessibility", "android-compose-a11y"],
    },
  },
  checklist: [
    "アバターは 1:1 と 3 段フォールバックを持つか。",
    "画像コンテナに aspect-ratio があり cover で歪んでいないか。",
    "カルーセルは自動再生せず Peek・位置表示・前後操作があるか。",
  ],
  relatedThemeIds: ["08", "25", "42", "49"],
  sourceIds: ["web-vitals-cls", "mdn-aspect-ratio", "wcag-name-role-value"],
  designEngineering: {
    verdict:
      "比率予約・cover 倍率・フォールバック状態機械・Peek 幅は数式化可能。カルーセル採否と焦点は人が決める。",
    summary:
      "H_box=W/R；scale=max(W_box/W_img,H_box/H_img)；fontSize≈0.4D；W_card=W_vp-pad-gap-0.15W_vp。",
    formalizableShare: 0.9,
    definitions: [
      { term: "reservedHeight", meaning: "W_box / R_aspect で CLS=0 の予約高さ。" },
      { term: "AvatarState", meaning: "loading→image→initials→genericIcon の遷移。" },
      { term: "peekCardWidth", meaning: "次カード 15% 見せのカード幅。" },
    ],
    codeExample: {
      language: "typescript",
      title: "メディア計算",
      source: `function reservedHeight(containerWidth: number, aspectRatio: number) {
  return containerWidth / aspectRatio;
}
function carouselCardWidth(viewportW: number, padX = 16, gap = 12, peekRatio = 0.15) {
  const peekW = Math.round(viewportW * peekRatio);
  return Math.max(200, viewportW - padX - gap - peekW);
}`,
    },
    boundary: {
      computable: ["CLS 予約", "cover scale", "イニシャル 0.4D", "Peek 幅", "フォールバック順"],
      tunable: ["16:9 vs 4:3", "peek 12〜18%", "直径 44 vs 48"],
      humanJudgment: [
        "カルーセル vs 縦リスト",
        "object-position の焦点",
        "自動再生の要否（原則不要）",
      ],
    },
    lanes: {
      ios: { notes: "AppAvatar + PeekCarousel。", formula: "fontSize = 0.40 × D" },
      android: { notes: "Coil crop + HorizontalPager padding。", formula: "touch ≥ 48dp" },
    },
  },
} satisfies CompleteTheme;
