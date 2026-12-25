import type { CompleteTheme } from "../../../schema/theme.ts";

export const theme = {
  id: "01",
  slug: "01-visual-hierarchy",
  titleJa: "視覚的階層",
  titleEn: "Visual Hierarchy",
  phase: 1,
  status: "complete",
  summary:
    "画面を開いた瞬間に「どこを見て、次に何をすればいいか」を迷わせないための最も基礎的な設計技術。",
  tldr: {
    lead: "全部を同じ強さで見せると、結果的に何も目立たない",
    body: "視覚的階層とは、情報の重要度をサイズ・太さ・濃淡・余白の物理的な強弱に変換し、視線を意図した順番に誘導する技術です。",
  },
  glossaryIds: [
    "visual-hierarchy",
    "focal-point",
    "scannability",
    "typographic-scale",
    "squint-test",
    "preattentive",
  ],
  demos: [
    {
      id: "plan-card",
      title: "プラン確認カード",
      description:
        "Before / After とスクイント、サイズ・ウェイト・濃淡・余白の個別トグルで階層を体感する。",
    },
    {
      id: "activity-list",
      title: "通知リスト",
      description:
        "Primary / Secondary / Tertiary の3段階だけで流し読みの速さが変わることを比べる。",
    },
  ],
  problem:
    "機能や注釈が増えるたびに文字を大きくしたり枠で囲ったりすると、全要素が同じ視覚的重みになり、ユーザーは最初の1〜2秒で画面の目的を掴めず離脱や誤操作を起こします。",
  mechanism:
    "人間の視覚は左上から順に精読するのではなく、前注意的処理によって大きさ・明度差・色・位置・余白から無意識に重要度とグループを判定しています。",
  whyItWorks:
    "プロダクト上の重要度と視覚的な強さを一致させると、ユーザーは「どれが大事か」を頭で考えずに済むため、認知負荷が下がり次のアクションへ迷わず進めます。",
  principles: [
    "優先度は Primary / Secondary / Tertiary の3段階に絞る。",
    "サイズだけで差をつけず、文字の濃淡と余白を組み合わせる。",
    "1画面の主 CTA は原則1つにする。",
  ],
  engineering: {
    conclusion:
      "部分的なルール違反の検知は可能だが、完全な自動検知・自動修正は不可能。トークン違反やコントラスト比などの下限は自動化できるが、「この画面で何が一番重要か」はコード構造だけでは解けない。",
    checks: [
      {
        target: "定義外フォントサイズ・生カラーコード",
        detect: "possible",
        autofix: "partial",
        means: "Stylelint / SwiftLint / detekt によるトークン検査",
      },
      {
        target: "文字と背景のコントラスト比（WCAG）",
        detect: "possible",
        autofix: "partial",
        means: "axe-core / Accessibility Audit / Accessibility Scanner",
      },
      {
        target: "1画面内の Primary ボタン2個以上",
        detect: "possible",
        autofix: "impossible",
        means: "Playwright / XCUITest / Compose UI Test",
      },
      {
        target: "どの情報が最優先かの妥当性",
        detect: "impossible",
        autofix: "impossible",
        means: "人間によるタスク・事業文脈の判断",
      },
    ],
    rootCauses: [
      "意味的優先度の欠如：その画面で価格が最優先か警告が最優先かはビジネス目的で決まり、AST や DOM に正解が存在しない。",
      "視覚的重みの非線形性：強さはサイズ・太さ・色・余白・写真・周囲の密度が掛け合わさるため、単一の数値閾値で最適解を出せない。",
      "自動修正の安全性リスク：機械的に要素を薄くすると、法的に明示すべき注意事項まで目立たなくする危険がある。",
    ],
    solution:
      "完全自動化を目指す代わりに、デザインシステムの API 側で役割（Primary / Secondary / Tertiary）を型として強制し、エンジニアは「この要素はどの役割か」だけを決める。",
  },
  platforms: {
    "web-desktop": {
      applicability: "applicable",
      role: "applies",
      principles: [
        "見出し階層（h1–h3）と視覚的な強さを一致させる。見た目だけ大きくして見出しレベルを飛ばさない。",
        "hover で初めて重要度が分かる設計にせず、静止状態で主従が分かること。",
      ],
      constraints: [
        "広い画面でも本文の行長を抑え、主 CTA が視線の端に飛ばないようにする。",
        "キーボードフォーカス時も階層が崩れないよう、フォーカスリングを主操作に付ける。",
      ],
      interactions: [
        "Tab 移動の順序は視覚的な読み順と揃える。",
        "マウスホバーは補助であり、階層の本体はサイズ・ウェイト・濃淡で作る。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["axe-core", "Playwright", "eslint-plugin-jsx-a11y"],
        notes: "見出しレベルの飛びとコントラストは検知できる。何を主役にするかはレビューが必要。",
      },
      guardrails: [
        "ページに h1 を1つ置き、主 CTA を視覚的にもプログラム的にも1つにする。",
        "本文色はセマンティックトークン以外を使わない。",
      ],
      codeExample: {
        language: "html",
        title: "役割をクラスで固定する HTML",
        code: `<article class="plan">
  <p class="text-tertiary">Pro プラン（月額）</p>
  <p class="text-primary">¥1,200 / 月</p>
  <p class="text-secondary">クラウド同期とチーム共有が使えます。</p>
  <button class="cta-primary" type="button">Pro プランを開始する</button>
  <button class="cta-tertiary" type="button">今はスキップする</button>
</article>`,
      },
    },
    "web-mobile": {
      applicability: "applicable",
      role: "applies",
      principles: [
        "狭い幅では横並びの強弱が潰れやすいので、主情報を上、主 CTA を下に積む。",
        "指で隠れる位置に唯一の手がかりを置かない。",
      ],
      constraints: [
        "320 CSS px 幅でも価格と主ボタンが同時に見えること。",
        "ブラウザ UI で下部が隠れても、主 CTA がセーフエリア内に残ること。",
      ],
      interactions: [
        "タップ領域を広げても、視覚的な主従（塗り vs テキスト）は維持する。",
        "hover 前提の強調は使わない。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Playwright 390px", "axe-core"],
        notes: "はみ出しとコントラストは測れる。スクイントでの主従は人が確認する。",
      },
      guardrails: [
        "モバイル幅のスクリーンショットで、ぼかし後も主 CTA が残るか確認する。",
        "同じ強さのボタンを縦に2つ並べない。",
      ],
      codeExample: {
        language: "css",
        title: "狭い幅でも主従を保つ CSS",
        code: `.plan { display: grid; gap: 0.75rem; }
.text-primary { font-size: 1.75rem; font-weight: 650; }
.text-secondary { color: var(--color-text-secondary); }
.cta-primary { min-height: 44px; background: var(--color-accent); color: white; }
.cta-tertiary { background: transparent; color: var(--color-text-secondary); }`,
      },
    },
    ios: {
      applicability: "applicable",
      role: "applies",
      principles: [
        "Dynamic Type の Text Style（.headline / .subheadline / .caption）で階層を組む。",
        "主ボタンは borderedProminent、補助は bordered か plain にする。",
      ],
      constraints: [
        "固定ポイントサイズで階層を作ると、文字拡大時に序列が崩れる。",
        "ナビゲーションバーの確定操作は1つに絞る。",
      ],
      interactions: [
        "VoiceOver の読み上げ順は視覚的な主従と揃える。",
        "スクイント相当の確認として、文字サイズを上げても主 CTA が残るか見る。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Accessibility Audit", "XCUITest", "SwiftLint"],
        notes: "固定フォントとコントラストは拾える。画面ごとの主役判断はできない。",
      },
      guardrails: [
        "Text に hierarchy 修飾子を通し、生の font size を画面に散らさない。",
        "1画面に .borderedProminent を2つ置かない。",
      ],
      codeExample: {
        language: "swift",
        title: "役割を型で強制する SwiftUI",
        code: `enum TextHierarchy { case primary, secondary, tertiary }

extension Text {
  func hierarchy(_ level: TextHierarchy) -> some View {
    switch level {
    case .primary: font(.headline).foregroundStyle(.primary)
    case .secondary: font(.subheadline).foregroundStyle(.secondary)
    case .tertiary: font(.caption).foregroundStyle(.tertiary)
    }
  }
}`,
      },
    },
    android: {
      applicability: "applicable",
      role: "applies",
      principles: [
        "Material 3 の type scale（headline / body / label）で役割を固定する。",
        "主操作は Filled Button、補助は Text Button か Outlined にする。",
      ],
      constraints: [
        "フォントスケール拡大時も、主ボタンのラベルが切れないこと。",
        "FAB と画面内の Filled Button が同時に主操作を主張しないこと。",
      ],
      interactions: [
        "TalkBack のフォーカス順は視覚的な読み順に合わせる。",
        "Ripple は押下フィードバックであり、階層の代わりにはしない。",
      ],
      detection: {
        detect: "partial",
        autofix: "impossible",
        tools: ["Compose UI Test", "Android Lint", "detekt"],
        notes: "トークン外の TextStyle は検知できる。事業上の優先度は判断できない。",
      },
      guardrails: [
        "Typography トークン以外の fontSize 直書きを禁止する。",
        "1画面の Filled な主要ボタンは原則1つ。",
      ],
      codeExample: {
        language: "kotlin",
        title: "役割付きテキストの Compose 例",
        code: `@Composable
fun PlanPrice(price: String) {
  Text(price, style = MaterialTheme.typography.headlineMedium)
}

@Composable
fun PlanActions(onStart: () -> Unit, onSkip: () -> Unit) {
  Button(onClick = onStart, modifier = Modifier.fillMaxWidth()) {
    Text("Pro プランを開始する")
  }
  TextButton(onClick = onSkip) { Text("今はスキップする") }
}`,
      },
    },
  },
  checklist: [
    "画面をぼかして見たとき、最初に目が止まる場所と押すべきボタンが1秒でわかるか。",
    "画面内のテキストの強さが Primary / Secondary / Tertiary の3段階に収まっているか。",
    "同じ画面に強い塗りつぶしボタンが2つ以上並んで奪い合っていないか。",
  ],
  relatedThemeIds: ["04", "05", "17"],
  sourceIds: ["nng-hierarchy", "material-structure", "wcag-contrast", "apple-hig-type"],
} as const satisfies CompleteTheme;
