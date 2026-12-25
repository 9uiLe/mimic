import type { CompleteTheme } from "../../../schema/theme.ts";

export const theme = {
  id: "37",
  slug: "37-constraint-layout-responsive",
  titleJa: "制約ベースレイアウトとレスポンシブ設計",
  titleEn: "Constraint Layout & Responsive Design",
  phase: 9,
  status: "complete",
  summary:
    "要素に座標ではなく「内容に合わせる」「親を埋める」という関係を与え、画面幅や文字サイズが変わっても崩れないレイアウトを組み立てる。",
  tldr: {
    lead: "位置と寸法を数値で置かず、要素同士の関係（Hug・Fill・優先度）で決める",
    body: "固定幅や絶対座標で組んだ画面は、デザインした端末の幅でしか正しく見えません。Hug・Fill・優先度・Reflow という制約を与えると、狭い画面でも広い画面でも同じ意図が保たれます。",
  },
  glossaryIds: ["constraint-layout", "hug-fill", "reflow", "breakpoints", "safe-area"],
  demos: [
    {
      id: "constraint-viewport",
      title: "画面幅を切り替える Before / After",
      description: "320 / 390 / 640 px 相当と、固定幅 vs 制約ベースを切り替えて比べる。",
    },
  ],
  problem:
    "デザインカンプは多くの場合ひとつの端末幅で作られます。実装で要素をその座標と幅のまま置くと、小さい端末では右側がはみ出し、広い画面では内容が左に固まり、文字サイズを大きくした利用者でも同じ崩れが起きます。",
  mechanism:
    "「幅 360px」「左から 180px」という指定は、ひとつの状態の結果を記録しているだけです。画面幅が変わってもその数値は変わりません。一方、Hug・Fill・優先度・最小幅・最大幅という制約は、幅が変わったときに何をどう計算し直すかという規則です。",
  whyItWorks:
    "幅が余れば Fill の要素が吸収し、足りなければ優先度の低い要素から縮むか折り返します。それでも収まらなければ縦積みへ切り替えます。どの幅でも「主要ボタンは読める」「バッジは潰れない」「本文は端まで使う」という意図が保たれます。",
  principles: [
    "コンポーネントごとに、各要素が Hug・Fill・Fixed のどれかを言葉で決める。",
    "幅が足りないときに先に縮む要素と、縦積みに切り替える条件を仕様として書く。",
    "最小幅、標準、広い画面、最大文字サイズ、キーボード表示中で確認する。",
  ],
  engineering: {
    conclusion:
      "はみ出しや重なりは複数の幅で自動検出できるが、「どの要素が伸びるべきか」は意図を読まないと決められない。",
    checks: [
      {
        target: "画面外へのはみ出し・要素の重なり",
        detect: "possible",
        autofix: "partial",
        means: "複数の幅と文字サイズでの描画検査",
      },
      {
        target: "ボタン文字の欠け・省略",
        detect: "possible",
        autofix: "partial",
        means: "欠けは分かるが、縦積みか文言短縮かは設計判断",
      },
      {
        target: "固定幅・絶対座標の指定",
        detect: "partial",
        autofix: "partial",
        means: "指定は拾えるが、アイコンなど固定が正しい場合と区別しにくい",
      },
      {
        target: "縦積みへ切り替える幅が適切か",
        detect: "impossible",
        autofix: "impossible",
        means: "内容の重要度と読み順による",
      },
    ],
    rootCauses: [
      "同じ固定幅でも、アバターのように固定が正しい要素と、本文のように伸びるべき要素があり、コードの数値だけでは区別できない。",
      "画面幅、文字サイズ、言語、キーボード、向きの組み合わせは多く、すべてを描画して比べることは現実的ではない。",
      "自動で折り返しや縮小を入れても、情報の優先順位が保たれるとは限らず、修正が別の崩れを生むことがある。",
    ],
    solution:
      "要素ごとに Hug / Fill / Fixed と縮む順番を仕様化し、複数幅の描画検査ではみ出しを機械で拾い、間延びや読み順は人が確認する。",
  },
  platforms: {
    "web-desktop": {
      applicability: "applicable",
      role: "core",
      principles: [
        "本文は Fill、バッジは Hug、アバターは Fixed。広い画面では max-width で行長を抑える。",
        "コンテナクエリで、画面全体ではなく入れ物の幅を見て配置を切り替える。",
      ],
      constraints: [
        "ウィンドウはユーザーが自由にリサイズする。特定のノート PC 幅だけを正解にしない。",
        "WCAG 1.4.10 Reflow：320 CSS px 相当で横スクロールなしに読めること。",
      ],
      interactions: [
        "リサイズ中も主要ボタンのラベルが切れないこと。",
        "キーボード操作時のフォーカス位置が、折り返し後も見失われないこと。",
      ],
      detection: {
        detect: "partial",
        autofix: "partial",
        tools: ["Playwright", "axe-core"],
        notes: "はみ出しは検知できる。余白が意図した間かは人が見る。",
      },
      guardrails: [
        "カード全体を px 固定幅にしない。",
        "主要ボタンは white-space: nowrap のまま固定幅に閉じ込めない。",
      ],
      codeExample: {
        language: "css",
        title: "Fill と最大幅、狭いときの縦積み",
        code: `.plan-card { width: min(100%, 560px); margin-inline: auto; }
.plan-card .title { flex: 1 1 auto; min-width: 0; }
.plan-card .badge { flex: 0 0 auto; }
.plan-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
@container (max-width: 360px) {
  .plan-actions { flex-direction: column; }
}`,
      },
    },
    "web-mobile": {
      applicability: "applicable",
      role: "core",
      principles: [
        "320 CSS px 幅を最初の確認条件にする。",
        "収まらないボタンは縦積みし、主要ボタンを上に置く。",
      ],
      constraints: [
        "ブラウザ UI とセーフエリアで使える高さが変わる。",
        "横スクロールをページ全体に発生させない。",
      ],
      interactions: [
        "回転や分割表示で幅が変わっても、入力中の内容が消えないこと。",
        "下部固定ボタンがキーボードに隠れないこと。",
      ],
      detection: {
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright 320px / 390px", "axe-core"],
        notes: "はみ出しと欠けは測れる。縦積みの読み順は人が確認する。",
      },
      guardrails: ["viewport メタで幅を固定しない。", "画像とカードに max-width: 100% を付ける。"],
      codeExample: {
        language: "html",
        title: "モバイル幅でも Fill するカード",
        code: `<article class="plan-card">
  <h2>週末の作り置きプラン</h2>
  <p>毎週の献立を自動で提案します。</p>
  <div class="plan-actions">
    <button type="button">このプランを始める</button>
    <button type="button">あとで見る</button>
  </div>
</article>`,
      },
    },
    ios: {
      applicability: "applicable",
      role: "core",
      principles: [
        "Size Class（compact / regular）で大まかに分け、ViewThatFits で収まる候補を選ぶ。",
        "タイトルは layoutPriority を高くし、バッジは fixedSize で Hug する。",
      ],
      constraints: [
        "Dynamic Type 最大時も主要ボタンが切れないこと。",
        "セーフエリアとキーボードで使える領域が変わる。",
      ],
      interactions: [
        "回転と Split View で幅が変わっても、同じ意図の配置が保たれること。",
        "固定フレームの Preview だけで完了としない。",
      ],
      detection: {
        detect: "partial",
        autofix: "partial",
        tools: ["Xcode Preview 複数幅", "XCUITest", "Accessibility Audit"],
        notes: "はみ出しは Preview と UI テストで拾える。優先度の妥当性は人が見る。",
      },
      guardrails: ["本文に固定 width を付けない。", "regular 幅では読みやすい最大幅を設ける。"],
      codeExample: {
        language: "swift",
        title: "Hug / Fill / ViewThatFits",
        code: `VStack(alignment: .leading, spacing: 12) {
  HStack(alignment: .firstTextBaseline) {
    Text(title).font(.headline).layoutPriority(1)
    Text("人気").fixedSize()
  }
  ViewThatFits(in: .horizontal) {
    HStack { secondaryButton; primaryButton }
    VStack { primaryButton; secondaryButton }
  }
}
.frame(maxWidth: sizeClass == .regular ? 560 : .infinity, alignment: .leading)`,
      },
    },
    android: {
      applicability: "applicable",
      role: "core",
      principles: [
        "Window Size Class / Material breakpoints でレイアウトを切り替える。",
        "本文は weight で Fill、バッジは wrapContent で Hug。",
      ],
      constraints: [
        "Compact（おおよそ 600dp 未満）では単一ペイン、広い幅では最大幅を設ける。",
        "フォントスケール拡大時に固定幅 Text が切れないこと。",
      ],
      interactions: [
        "マルチウィンドウで幅が変わっても主要操作が残ること。",
        "システムバーと IME のインセットを避ける。",
      ],
      detection: {
        detect: "partial",
        autofix: "partial",
        tools: ["Compose Preview", "Compose UI Test", "Android Lint"],
        notes: "はみ出しは複数幅 Preview で拾える。どの要素を縮めるかは設計判断。",
      },
      guardrails: [
        "Modifier.width(360.dp) をカード全体に付けない。",
        "BoxWithConstraints か WindowSizeClass で縦積みを切り替える。",
      ],
      codeExample: {
        language: "kotlin",
        title: "幅に応じて縦積みする Compose",
        code: `BoxWithConstraints(Modifier.fillMaxWidth().widthIn(max = 560.dp)) {
  val stacked = maxWidth < 360.dp
  Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    Row {
      Text(title, modifier = Modifier.weight(1f), style = MaterialTheme.typography.titleMedium)
      AssistChip(onClick = {}, label = { Text("人気") })
    }
    if (stacked) {
      Button(onClick = onStart, modifier = Modifier.fillMaxWidth()) { Text("このプランを始める") }
      OutlinedButton(onClick = {}, modifier = Modifier.fillMaxWidth()) { Text("あとで見る") }
    } else {
      Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedButton(onClick = {}) { Text("あとで見る") }
        Button(onClick = onStart, modifier = Modifier.weight(1f)) { Text("このプランを始める") }
      }
    }
  }
}`,
      },
    },
  },
  checklist: [
    "各要素が Hug・Fill・Fixed のどれかが説明できるか。本文や主要ボタンが Fixed になっていないか。",
    "最小幅、標準、広い画面、最大文字サイズのプレビューがあり、ボタン文字の欠けや不自然な空白がないか。",
    "横に収まらないときの逃げ道（縦積み、折り返し）が決まっているか。セーフエリアとキーボード表示中に主要操作が隠れていないか。",
  ],
  relatedThemeIds: ["03", "17", "34"],
  sourceIds: [
    "wcag-reflow",
    "apple-hig-layout",
    "material-breakpoints",
    "android-window-size",
    "mdn-container",
  ],
} as const satisfies CompleteTheme;
