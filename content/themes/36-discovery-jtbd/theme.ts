import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "36",
  slug: "36-discovery-jtbd",
  status: "complete",
  category: "research-strategy-ai",
  title: {
    ja: "プロダクトディスカバリーと仮説検証",
    en: "Discovery & JTBD",
  },
  summary:
    "機能の要望から始めるのではなく、利用者が片付けたい用事を起点に仮説を立て、不確実さに合った試作で確かめる方法を学びます。",
  tldr: {
    lead: "作る前に、誰のどんな用事を片付けるのかを言葉にし、最も危うい仮定から小さく確かめる",
    body: "「フィルターボタンを追加する」は解決策のひとつにすぎません。用事から考えると別の解決策が見えます。仮説と成功の目安を先に決め、不確実さが大きい段階では粗い試作で早く学び、方向が固まってから細部を作り込みます。",
  },
  sharedPrinciples: [
    "仕様は機能名ではなく、誰がどんな状況で片付けたい用事から書く。",
    "最も危うい仮定と、何が観測できれば成功かを作る前に決める。",
    "課題が不明ならインタビュー、方向が不明なら Lo-fi、細部なら Hi-fi で確かめる。",
    "作った量ではなく、仮説が支持されたか否定されたかを前進の基準にする。",
  ],
  termIds: [
    "product-discovery",
    "jobs-to-be-done",
    "hypothesis-riskiest-assumption",
    "prototype-fidelity",
    "validated-learning",
    "fake-door",
    "outcome-output",
  ],
  demos: [
    {
      id: "discovery-jtbd",
      title: "具体例：Before / After デモ",
      caption:
        "レシピアプリの改善案を例に、機能仕様と JTBD による課題定義、Lo-fi / Hi-fi 試作を切り替えて比較できます。",
      file: "demos/DiscoveryJtbdDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "「フィルターが欲しい」という要望はすでに解決策の形をしています。そのまま作ると本当の原因が別にある場合に、使われない機能が増えます。",
    cognitiveOrStructural:
      "具体的な機能名が出ると、議論は配置や見た目に移りやすく、誰が・どんな状況で・何を片付けたいのかを確かめないまま作ることが目的になります。",
    whyItSolves:
      "用事から考えると、フィルター以外に候補を絞って提示する、材料から提案するといった案が出ます。成功の目安を先に決めれば、試作を見た結果を判断できます。",
    practicalPrinciples:
      "課題が不明なら話を聞き、解決策の方向が不明なら Lo-fi で複数案を比べ、方向が決まったら Hi-fi で使い勝手を見ます。",
  },
  engineering: {
    conclusion:
      "仮説や成功基準が書かれているかは確認できるが、その課題が本当に重要かは自動では判断できない。",
    detectability: "partial",
    autofix: "impossible",
    checks: [
      {
        target: "チケットに課題・仮説・成功基準の欄があるか",
        detect: "possible",
        autofix: "impossible",
        tools: ["Issue テンプレート Lint", "PR ボット"],
        notes: "空欄は見つけられるが、中身の質は別。",
      },
      {
        target: "機能名だけで課題が書かれていない仕様",
        detect: "partial",
        autofix: "impossible",
        tools: ["キーワードヒューリスティック"],
        notes: "言葉の形から推測はできるが、確実ではない。",
      },
      {
        target: "リリース後の利用状況や完了率",
        detect: "possible",
        autofix: "impossible",
        tools: ["分析ダッシュボード"],
        notes: "結果は測れるが、作る前の判断には使えない。",
      },
      {
        target: "その用事が利用者にとって重要か",
        detect: "impossible",
        autofix: "impossible",
        tools: ["インタビュー", "行動観察"],
        notes: "行動と発言の観察が必要。",
      },
      {
        target: "試作の忠実度が不確実さに合っているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ディスカバリーレビュー"],
        notes: "何が分かっていないかの判断が必要。",
      },
    ],
    rootCauses: [
      "課題の重要性は、利用者の状況、代わりの手段、我慢している不便さによって決まり、コードや画面には現れない。",
      "口にした要望と実際の行動が一致しないことがあり、記録された言葉だけでは本当の用事を特定できない。",
      "仮説が外れたときに課題を変えるのか解決策を変えるのかは、学びの解釈に依存する。",
      "成功の目安を数値で置いても、その数値が意味のある変化かどうかは文脈で判断する必要がある。",
    ],
    realisticApproach:
      "テンプレートと bot で欄の有無を守り、観察メモと成功指標を同じチケットに残す。重要性と忠実度の判断はファシリテーションで行う。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["PR テンプレート", "Issue フィールド検査"],
      impossibleReason: "用事の切実さと仮説の妥当性は対話と観察でしか分からない。",
      guardrails: [
        "PR 説明に JTBD・危うい仮定・成功指標の見出しを必須にする。",
        "Lo-fi 試作リンクが無い大規模 UI 変更を警告する。",
      ],
      codeExample: {
        language: "typescript",
        title: "チケット必須フィールド",
        source: `const REQUIRED = ["job", "riskiestAssumption", "successSignal"] as const;

function validateDiscovery(meta: Record<string, string>) {
  return REQUIRED.every((key) => meta[key]?.trim().length > 0);
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["モバイル試作の URL 共有", "観察メモテンプレ"],
      impossibleReason: "現場観察の解釈は人が行う。",
      guardrails: [
        "実機テスト用の短い Lo-fi URL を先に配布する。",
        "成功指標は観察シートの先頭に印刷する。",
      ],
      codeExample: {
        language: "html",
        title: "Lo-fi 候補のみのワイヤー",
        source: `<main>
  <h1>今夜の候補（3件）</h1>
  <button type="button">香味だれ鶏</button>
</main>`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Xcode Preview", "TestFlight メモ"],
      impossibleReason: "仮説の優先順位はプロダクト文脈による。",
      guardrails: [
        "Hypothesis 構造体を設計ドキュメントとコードで共有する。",
        "紙プロトタイプの写真をチケットに添付する。",
      ],
      codeExample: {
        language: "swift",
        title: "仮説の記録",
        source: `struct Hypothesis {
  let job: String
  let riskiestAssumption: String
  let successSignal: String
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "impossible",
      tools: ["Compose Preview", "Play Console 事前登録"],
      impossibleReason: "フェイクドアの倫理判断は自動化できない。",
      guardrails: [
        "Issue メタデータに検証方法を列挙する。",
        "Hi-fi を要求する前に Lo-fi の観察ログを要求する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "検証方法の列挙",
        source: `enum class ValidationMethod {
  Interview,
  PaperPrototype,
  UsabilityTest,
  FakeDoor,
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "仕様ページに用事・仮説・成功指標・忠実度を並べて書く。",
        "Lo-fi と Hi-fi を同じチケットでバージョン管理する。",
      ],
      constraints: [
        "機能リストだけの PR をそのまま通さない。",
        "観察メモが無い Hi-fi だけの変更を警戒する。",
      ],
      interactions: [
        "レビュアーが成功指標に照らしてコメントできる。",
        "試作 URL からインタラクションを再現できる。",
      ],
      detectionNotes: "PR テンプレート bot で必須見出しの有無を検査する。",
      sourceIds: ["nng-discovery-deliver", "intercom-jtbd", "nng-heuristics"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "実機での候補選択までを Lo-fi で先に観察する。",
        "成功指標は観察中にメモできるよう短く書く。",
      ],
      constraints: ["片手で試せる操作数に抑える。", "Hi-fi は Lo-fi 学習後にだけ作る。"],
      interactions: ["候補タップから決定までの秒数を記録する。", "迷いの発話をメモする。"],
      detectionNotes: "チケットに観察ログ欄があるかを確認する。",
      sourceIds: ["nng-discovery-deliver", "hoober-hold-mobile"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "Keynote や紙から SwiftUI 試作へ段階的に忠実度を上げる。",
        "危うい仮定を観察シートの先頭に置く。",
      ],
      constraints: [
        "TestFlight 前に Lo-fi 観察を完了する。",
        "FaceTime 観察では操作より発話を優先する。",
      ],
      interactions: ["Preview 共有でチームが同じ仮説を見る。", "決定までの時間を手動計測する。"],
      detectionNotes: "チケットに Hypothesis フィールドと試作リンクがあるか確認する。",
      sourceIds: ["apple-hig", "intercom-jtbd", "nng-discovery-deliver"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Compose Preview と手書きスケッチを併記する。",
        "フェイクドアは期待を裏切らない説明を必須にする。",
      ],
      constraints: [
        "大規模 UI 実装前に紙プロトタイプを必須にする。",
        "成功指標は数値と観察方法をセットで書く。",
      ],
      interactions: [
        "候補カードのタップ領域を観察する。",
        "Play Console 事前登録は説明付きで行う。",
      ],
      detectionNotes: "Issue メタデータに validationMethod があるか検査する。",
      sourceIds: ["material-3", "nng-discovery-deliver", "intercom-jtbd"],
    },
  },
  checklist: [
    "PR や仕様が、追加する機能ではなく、誰がどんな状況で片付けたい用事から説明されているか。",
    "最も危うい仮定と、何が観測できれば成功かが、作る前に書かれているか。",
    "試作の作り込み具合は、今わかっていないことに合っているか。方向が未決なのに細部まで作り込んでいないか。",
  ],
  relatedThemeIds: ["01", "18", "35", "37"],
  sourceIds: ["nng-discovery-deliver", "intercom-jtbd", "nng-heuristics"],
} satisfies CompleteTheme;
