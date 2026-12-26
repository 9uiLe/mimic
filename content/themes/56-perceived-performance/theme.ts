import type { CompleteTheme } from "../../../schema/theme";

const PERF_TS = `/** CLS 寄与: impactFraction × distanceFraction（未影響ビューポート比 × 移動距離比） */
export function layoutShiftScore(impactFraction: number, distanceFraction: number): number {
  return Math.max(0, impactFraction) * Math.max(0, distanceFraction);
}

/** 楽観更新: 失敗時は必ず S0 へ。不可逆操作は optimistic === false */
export type OptimisticPolicy = {
  optimistic: boolean;
  rollbackInvariant: "restore-pre-mutation-snapshot";
};

export const RESPONSE_BANDS_MS = {
  instant: 100,
  flow: 1000,
  attention: 10_000,
  dohertyMax: 400,
} as const;`;

export const theme = {
  id: "56",
  slug: "56-perceived-performance",
  status: "complete",
  phase: 12,
  title: {
    ja: "知覚パフォーマンスと楽観的UI",
    en: "Perceived Performance",
  },
  summary: "待ち時間の感じ方、楽観的更新、CLS を体験品質として設計する。",
  tldr: {
    lead: "速さは実測ミリ秒ではなく、ユーザーが待たされたと感じるかで決まる。400ms を超える操作は楽観的UIか形状一致スケルトンで受け止める",
    body: "いいね・保存など低リスク操作は 0ms で画面を更新し、失敗時だけロールバックします。読み込み中は最終レイアウトと同じ高さのスケルトンで空間を予約し、CLS を 0.1 以下に抑えます。決済・削除など不可逆操作では楽観更新を避けます。",
  },
  sharedPrinciples: [
    "操作から 100ms 以内に視覚反応があり、400ms（ドハティ閾値）以内に結果が見えること。",
    "楽観的UIは失敗時必ず更新前状態へ戻す。不可逆操作には使わない。",
    "画像・バナー・リスト行は読み込み前から最終高さを確保し、CLS を悪化させない。",
    "200ms 未満で終わる処理に一瞬だけスピナーを出さない（delayed loading）。",
  ],
  termIds: [
    "perceived-performance",
    "doherty-threshold",
    "optimistic-ui",
    "cumulative-layout-shift-cls",
    "skeleton-screen-cls",
    "optimistic-rollback-invariant",
  ],
  demos: [
    {
      id: "optimistic-ui",
      title: "具体例① ブロッキング待機 vs 楽観的UI",
      caption:
        "保存トグルで Before のスピナー待機と After の即時更新＋失敗ロールバックを、結果ボタンで再現できます。",
      file: "demos/OptimisticUiDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "cls-skeleton",
      title: "具体例② レイアウトシフト vs 形状一致スケルトン",
      caption:
        "バナー遅延読み込みで下の CTA が跳ねる Before と、72px スケルトンで CLS を抑える After を比較できます。",
      file: "demos/ClsSkeletonDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "モバイル回線では 300〜1000ms の待ちが日常化し、反応がないと連打・離脱につながります。遅延挿入は誤タップも誘発します。",
    cognitiveOrStructural:
      "人は 0.1s 未満を瞬間、1s 未満を思考の流れの中と感じます。400ms を超える空白は対話の途切れとしてストレスになります。",
    whyItSolves:
      "楽観的UIで意図を即座に可視化し、スケルトンでレイアウトを固定すると、実測が同じでも体験品質が上がり、CLS も抑えられます。",
    practicalPrinciples:
      "低リスクトグルは optimistic + rollback テスト。メディアは寸法先行。不可逆は明示プログレス。",
  },
  engineering: {
    conclusion:
      "CLS・INP・ロールバック不変条件は機械検証できる。どの操作を楽観化してよいかは業務リスクの判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "CLS > 0.1",
        detect: "possible",
        autofix: "partial",
        tools: ["Lighthouse CI", "design:gate"],
        notes: "寸法欠落画像を Lint で補助できる。",
      },
      {
        target: "楽観更新のロールバック漏れ",
        detect: "possible",
        autofix: "impossible",
        tools: ["Vitest", "MSW 失敗モック", "XCTest"],
        notes: "失敗時 S === S0 を保証する。",
      },
      {
        target: "INP / 入力遅延",
        detect: "possible",
        autofix: "partial",
        tools: ["CrUX", "Playwright trace"],
        notes: "400ms 超は警告帯。",
      },
      {
        target: "楽観更新の適用可否",
        detect: "impossible",
        autofix: "impossible",
        tools: ["業務リスクレビュー"],
        notes: "決済・在庫は人が除外リスト化する。",
      },
      {
        target: "スケルトン形状の心理的一致",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザビリティテスト"],
        notes: "高さ一致は計測できるが、安心感は人が見る。",
      },
    ],
    rootCauses: [
      "ネットワーク遅延は端末から除去できないが、空白時間は UI で埋められる。",
      "楽観更新の誤適用は金銭・在庫損失につながり、自動化で許可できない。",
      "短すぎるローディング表示はチラつきとなり、かえって遅く感じる。",
    ],
    realisticApproach:
      "CLS・寸法 Lint・rollback ユニットテストを CI に入れ、楽観対象リストとスケルトン形状は設計レビューで管理する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Lighthouse", "Playwright", "axe-core"],
      impossibleReason: "どの API を optimistic にするかはドメイン依存。",
      guardrails: [
        "img に width/height または aspect-ratio を必須にする Lint。",
        "useOptimistic / onMutate + onError パターンをテンプレ化し rollback テストを共有する。",
      ],
      codeExample: {
        language: "typescript",
        title: "TanStack Query 楽観更新の骨格",
        source: `onMutate: async (next) => {
  const previous = cache.get();
  cache.set(next);
  return { previous };
},
onError: (_err, _vars, ctx) => {
  if (ctx?.previous) cache.set(ctx.previous);
},`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "Lighthouse mobile"],
      impossibleReason: "390px での優先表示と遅延ローディング閾値は製品判断。",
      guardrails: [
        "固定フッター CTA の上に遅延バナーを挿入しない（min-height 予約）。",
        "トグル操作で全画面スピナーを出さない。",
      ],
      codeExample: {
        language: "css",
        title: "CLS 防止の aspect-ratio",
        source: `.hero-media {
  aspect-ratio: 16 / 9;
  width: 100%;
  min-height: 72px;
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["MetricKit", "XCTest async"],
      impossibleReason: "キャッシュ戦略と楽観対象は API 契約次第。",
      guardrails: [
        "toggle 前 snapshot を保持し catch で必ず復元する。",
        "AsyncImage に固定 frame と placeholder。",
      ],
      codeExample: {
        language: "swift",
        title: "楽観更新とロールバック",
        source: `let previous = isBookmarked
isBookmarked.toggle()
do { try await api.setBookmarked(isBookmarked) }
catch { isBookmarked = previous }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose UI Test", "Firebase Performance"],
      impossibleReason: "Room キャッシュと楽観の境界はドメイン設計。",
      guardrails: [
        "StateFlow 更新前に snapshot を保持し、失敗 Snackbar で再試行。",
        "LazyColumn アイテム高を固定する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "ViewModel 楽観更新",
        source: `val prev = state.value
_uiState.value = prev.copy(saved = !prev.saved)
runCatching { repo.save(_uiState.value.saved) }
  .onFailure { _uiState.value = prev }`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "hover・prefetch で遷移実測を短縮しつつ、クリック後 100ms 以内に視覚反応。",
        "CLS と INP をダッシュボード監視。",
      ],
      constraints: ["遅延挿入バナーでクリック目標が動かないこと。"],
      interactions: ["楽観トグルはキーボードでも即時反映。"],
      detectionNotes: "1280px Lighthouse とデモ rollback 操作を Playwright 化。",
      sourceIds: ["web-vitals-cls", "nng-response-times", "wcag-reflow"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "390px で CTA とスケルトンの高さを一致。",
        "連打防止は楽観 UI と duplicate submit ガードの併用。",
      ],
      constraints: ["日本語ラベルの不自然な折り返しを避ける。"],
      interactions: ["失敗は toast / inline で再試行導線。"],
      detectionNotes: "390px light/dark axe と CLS デモのボタン位置計測。",
      sourceIds: ["web-vitals-cls", "hoober-hold-mobile", "nng-response-times"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "redacted placeholder で高さ固定。",
        "Haptic は成功確認のみ、失敗は意味のある文言。",
      ],
      constraints: ["Dynamic Type 後もスケルトン行高が極端に縮まない。"],
      interactions: ["Pull 時はキャッシュ先行描画。"],
      detectionNotes: "MetricKit と rollback XCTest。",
      sourceIds: ["apple-hig", "nng-response-times", "web-vitals-cls"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Paging キャッシュ先行。",
        "Snackbar でロールバックを通知。",
      ],
      constraints: ["固定フッター上への遅延挿入を避ける。"],
      interactions: ["主操作ボタンは 48dp 以上。"],
      detectionNotes: "Compose 高さアサートと API 失敗テスト。",
      sourceIds: ["material-3", "android-a11y-apps", "nng-response-times"],
    },
  },
  checklist: [
    "いいね・保存など軽いトグルが通信完了まで全画面ブロックしていないか（楽観更新＋失敗ロールバックがあるか）。",
    "遅延読み込みメディアに寸法またはスケルトンがあり、CLS が悪化していないか。",
    "決済・削除など不可逆操作で楽観更新を使っていないか。",
  ],
  relatedThemeIds: ["41", "42", "13", "11"],
  sourceIds: ["web-vitals-cls", "nng-response-times", "mdn-layout-instability", "nng-heuristics"],
  designEngineering: {
    verdict: "CLS・応答時間帯・ロールバック不変条件は定式化できる。楽観適用範囲は人が決める。",
    summary:
      "CLS = Σ(impact × distance)；Nielsen 100ms/1s/10s；Doherty ≤400ms；楽観失敗時 S → S0。",
    formalizableShare: 0.74,
    definitions: [
      {
        term: "impact fraction",
        meaning: "レイアウト変動が影響したビューポート割合（0〜1）。",
      },
      {
        term: "distance fraction",
        meaning: "動いた距離をビューポート高で割った比（0〜1）。",
      },
      {
        term: "Doherty threshold",
        meaning: "対話が途切れにくい応答上限の目安 ≤ 400ms。",
      },
      {
        term: "rollback invariant",
        meaning: "楽観 mutation 前の snapshot S0 へ、API 失敗時に必ず復元する。",
      },
    ],
    codeExample: {
      language: "typescript",
      title: "CLS 寄与と応答時間帯",
      source: PERF_TS,
    },
    boundary: {
      computable: [
        "CLS スコアと 0.1 閾値",
        "img aspect-ratio 欠落",
        "失敗時 state === S0 テスト",
        "入力〜ペイント 400ms 警告",
      ],
      tunable: ["delayed spinner 150〜300ms", "スケルトン行数 k"],
      humanJudgment: [
        "楽観更新してよい操作のホワイトリスト",
        "スケルトン形状が内容と心理的一致しているか",
        "決済・在庫の不可逆境界",
      ],
    },
    lanes: {
      "web-desktop": {
        notes: "Lighthouse lab + CrUX field。prefetch は実測短縮。",
        formula: "CLS = Σ impactFraction × distanceFraction",
      },
      "web-mobile": {
        notes: "390px で固定 CTA 上の impact をゼロ化。",
        formula: "min-height(hero) = 実画像高さ",
      },
      ios: {
        notes: "MetricKit Hang。frame 固定で distance≈0。",
        formula: "応答 ≤ 400ms（Doherty）を目標",
      },
      android: {
        notes: "Compose 高さ固定。StateFlow snapshot ロールバック。",
        formula: "rowHeight 固定 → impact fraction ↓",
      },
    },
  },
} satisfies CompleteTheme;