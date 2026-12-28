import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "52",
  slug: "52-brand-personality-principles",
  status: "complete",
  category: "visual-brand",
  title: {
    ja: "ブランド人格とデザイン原則の決め方",
    en: "Brand Personality & Design Principles",
  },
  summary:
    "ブランド色を決める前に、利用の瞬間の感情からブランド人格を具体化し、This-Not-That と4軸スペクトラムで UI トークンへ翻訳する方法を学びます。Phase 9 ではテーマ37（制約レイアウト）のあと、テーマ51（ブランドカラー）とテーマ38（配色展開）の前段として位置づけます。",
  tldr: {
    lead: "ブランド人格は詩的なブレストではない。利用の瞬間の感情から逆算し、UI トークンへ翻訳する",
    body: "使う人がその画面を開いた瞬間の感情を先に特定し、「〜だが、〜ではない」で輪郭を鋭くし、4軸スペクトラムに置いて、色・角丸・書体・モーション・コピーという具体的なトークンへ直接翻訳します。テーマ51でブランド色を絞り、テーマ38で配色システムへ展開する、その手前の工程です。",
  },
  sharedPrinciples: [
    "人格は「おしゃれ」「使いやすい」など誰でも肯定する形容詞で止めない。This-Not-That を3組書く。",
    "4軸スペクトラムは少なくとも1軸を端に寄せ、真ん中だらけの平均人格にしない。",
    "角丸・彩度・モーション・コピーの調子を、同じ人格のトークン翻訳表と照合する。",
    "色の選定そのものはテーマ51、配色展開はテーマ38で行う。ここでは人格と原則を先に固定する。",
  ],
  termIds: [
    "emotion-led-brand-personality",
    "this-not-that-matrix",
    "personality-tone-spectrum",
    "user-emotional-context",
    "design-principles-product",
    "tone-and-manner-voice",
    "principle-token-mapping",
  ],
  demos: [
    {
      id: "personality-compare",
      title: "具体例① 曖昧な形容詞と This-Not-That の比較",
      caption:
        "Before / After を切り替え、同じ確認画面で人格が割れる問題と、境界線のある人格の差を比べられます。",
      file: "demos/PersonalityCompareDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "personality-translate",
      title: "具体例② 人格から UI へのリアルタイム翻訳",
      caption:
        "誠実・温かみ・先進の3人格を切り替え、カード・4軸・This-Not-That・トークン値が一緒に変わることを確認できます。",
      file: "demos/PersonalityTranslatorDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "「誠実」「温かみ」「モダン」と言われても、それが角丸や文言のどこに出るか分からないと、色の候補も選べず、画面ごとに人格が割れます。",
    cognitiveOrStructural:
      "人は抽象的な形容詞を、各自の経験から視覚（角丸・色・密度）と言葉（丁寧さ・くだけ具合）に翻訳します。共有の境界がないと、同じブリーフから別々の UI が出ます。",
    whyItSolves:
      "利用の瞬間の感情→4軸→This-Not-That→トークン翻訳の順で下ろすと、レビューで「この角丸はこの人格か」を確かめられ、テーマ51以降の色選定も同じ基準で進められます。",
    practicalPrinciples:
      "感情文脈を一文で書き、4軸を -2〜+2 で置き、This-Not-That を3組、トークン表に radius・chroma・motion・コピー調子を書く。",
  },
  engineering: {
    conclusion:
      "ブランド人格そのものは機械では決められない。決めた4軸から初期トークンを出し、逸脱を CI で検知することはできる。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "角丸のばらつき",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright computed style", "Swift BrandPersonalitySpectrum"],
        notes: "基準半径から ±2px を超える部品を拾う。",
      },
      {
        target: "彩度の範囲",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "OKLCH パース"],
        notes: "人格から出した accent chroma 帯からの逸脱。",
      },
      {
        target: "アニメーション時間",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint transition-duration", "iOS spring 帯"],
        notes: "静かな人格に跳ねる動きを検知。",
      },
      {
        target: "コピーの禁止語",
        detect: "possible",
        autofix: "impossible",
        tools: ["i18n lint", "PR コピー辞書"],
        notes: "誠実人格への「しちゃお」など。",
      },
      {
        target: "顧客の言葉にならない不安",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザーインタビュー"],
        notes: "不安は画面の値に現れない。",
      },
      {
        target: "文化的な信頼・創業者のビジョン",
        detect: "impossible",
        autofix: "impossible",
        tools: ["事業・戦略判断"],
        notes: "立ち位置は計測値ではなく意図の選択。",
      },
    ],
    rootCauses: [
      "人格を平均化するとどのプロダクトにも当てはまる無難な見た目になり、立ち位置が消える。",
      "利用の瞬間の感情はログや DOM から一意に読めない。",
      "「〜ではない」の境界は競合や作り手の意図で決まり、角丸だけでは復元できない。",
    ],
    realisticApproach:
      "BrandPersonalitySpectrum で baselineTokens を生成し、角丸・chroma・motion の逸脱を CI で止める。人格の正しさはヒューリスティック評価と対話で確認する。",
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
    "人格が「おしゃれ」「使いやすい」「モダン」で止まっていないか。This-Not-That が3組あるか。",
    "4軸の位置が利用の瞬間の感情から説明できるか。全軸が0に集まっていないか。",
    "角丸・彩度・モーション・コピーの調子がトークン翻訳と一致しているか。色選定はテーマ51、展開はテーマ38で行う。",
  ],
  relatedThemeIds: ["37", "51", "38", "05", "15"],
  sourceIds: ["material-3", "nng-heuristics", "wcag-contrast-minimum", "apple-hig-typography"],
} satisfies CompleteTheme;
