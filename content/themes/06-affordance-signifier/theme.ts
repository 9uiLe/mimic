import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "06",
  slug: "06-affordance-signifier",
  status: "complete",
  phase: 2,
  title: { ja: "アフォーダンスとシグニファイア", en: "Affordance & Signifier" },
  summary:
    "「これは押せるのか」「押したら何が起きるのか」を、ユーザーが考えずに見て判断できるようにする設計。押せそうに見えるのに押せない、押せるのに気づけない、という食い違いを具体例で整理します。",
  tldr: {
    lead: "押せるものは押せそうに、押せないものは押せなさそうに見せる",
    body: "シグニファイアは「それができる」とユーザーに伝える手がかりです。手がかりと実際の挙動がずれると、試し押しや空振りが繰り返されます。",
  },
  sharedPrinciples: [
    "同じ意味の操作には同じ手がかりを使い、画面ごとに発明しない。",
    "押せる要素と押せない要素を同じ見た目にしない。",
    "ジェスチャーだけで届く機能には、見える入口を併設する。",
    "無効状態は理由とセットで示す。",
  ],
  termIds: [
    "affordance",
    "signifier",
    "false-affordance",
    "hidden-affordance",
    "discoverability",
    "ui-feedback",
  ],
  demos: [
    {
      id: "settings-row",
      title: "具体例① 設定画面の行（触って比較）",
      caption: "各行をタップし、役割ごとのシェブロン・スイッチ・危険色の差を確かめられます。",
      file: "demos/SettingsRowDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "disabled-action",
      title: "具体例② 無効なボタンの伝え方",
      caption: "入力完了前後で保存ボタンの見た目と理由文の有無を比べられます。",
      file: "demos/DisabledActionDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "フラットな画面ではボタン・リンク・ただの文字の差が消え、押せるものを見逃したり押せないものを何度もタップしたりします。",
    cognitiveOrStructural:
      "ユーザーは慣習（塗られた矩形はボタン、シェブロンは次画面、スイッチは切替）で試す前に結果を予測します。手がかりがずれると予測が外れます。",
    whyItSolves:
      "シグニファイアが正しければ試行錯誤が減り、「次に何をすればいいか」を考える負荷も下がります。",
    practicalPrinciples:
      "行の役割を enum で表し、シェブロンやスイッチをコンポーネント側で必ず付ける。",
  },
  engineering: {
    conclusion:
      "構造上の矛盾は検知できるが、「そう見えるか」は機械には判定しきれない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "タップ処理があるのに button 役割がない",
        detect: "possible",
        autofix: "partial",
        tools: ["axe-core", "Playwright"],
        notes: "role 付与で改善可能。",
      },
      {
        target: "タップ領域が44pt未満",
        detect: "possible",
        autofix: "possible",
        tools: ["Accessibility Inspector"],
        notes: "hit target 拡張。",
      },
      {
        target: "無効ボタンに理由の説明がない",
        detect: "partial",
        autofix: "impossible",
        tools: ["コンポーネント API"],
        notes: "reason 文言は人が書く。",
      },
      {
        target: "押せないのに押せそうに見えるか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザビリティテスト"],
        notes: "知覚はコードに無い。",
      },
    ],
    rootCauses: [
      "「押せそう」は周囲との差と経験から生まれる印象で属性として存在しない。",
      "慣習がプラットフォームと時代で変わる。",
      "自動修正が階層を崩すことがある。",
    ],
    realisticApproach:
      "SettingsRowRole のような enum で行の役割を型にし、手がかりを役割から自動決定する。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe-core", "eslint-plugin-jsx-a11y"],
      impossibleReason: "リンクに見える span かどうかは文脈判断。",
      guardrails: [
        "button / a に意味のない div クリックハンドラを置かない。",
        "disabled には aria-describedby で理由を結ぶ。",
      ],
      codeExample: {
        language: "html",
        title: "無効ボタンと説明",
        source: `<button type="button" disabled aria-describedby="save-hint">保存</button>
<p id="save-hint">ニックネームを入力すると保存できます</p>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe-core", "Playwright touch"],
      impossibleReason: "行全体タップとネイティブコントロールの見え方の差は文脈依存。",
      guardrails: [
        "min-height 44px と cursor:pointer を押せる要素に限定する。",
        "擬似リンク色の span を禁止する。",
      ],
      codeExample: {
        language: "css",
        title: "押せる行の手がかり",
        source: `.settings-row--nav::after { content: "›"; color: var(--color-ink-tertiary); }
.settings-row--readonly { cursor: default; }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Accessibility Audit", "SwiftLint"],
      impossibleReason: "plain ボタンスタイルの行が押せるかは形状とコピー次第。",
      guardrails: [
        "NavigationLink は chevron、Toggle はスイッチを必ず表示する。",
        "destructive は role と confirmationDialog。",
      ],
      codeExample: {
        language: "swift",
        title: "SettingsRowRole",
        source: `enum SettingsRowRole { case navigation, readOnly, toggle, destructive }
// switch role で chevron / Toggle / plain を決定する`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test", "Accessibility Scanner"],
      impossibleReason: "TextButton と本文 Text の見分けはテーマ次第。",
      guardrails: [
        "ListItem は onClick があるときだけ ripple を付ける。",
        "TextButton ではなく Button を主操作に使う。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose の役割別行",
        source: `when (role) {
  Nav -> ListItem(headlineContent = { Text(title) }, trailingContent = { Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null) })
  ToggleRole -> ListItem(headlineContent = { Text(title) }, trailingContent = { Switch(checked, onCheckedChange) })
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "hover と focus-visible で押せる要素を補強するが、初期表示だけで判別できること。",
        "テーブル行のクリックはカーソルとキーボード focus で示す。",
      ],
      constraints: [
        "div onClick だけの行は keyboard 操作を失う。",
      ],
      interactions: [
        "disabled でもフォーカスさせるかどうかを設計し、理由を読み上げる。",
      ],
      detectionNotes: "axe name-role-value と tab 順の手動確認。",
      sourceIds: ["wcag-name-role-value", "wcag-focus-visible", "nng-heuristics"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: [
        "タップ領域 44px と、行末シェブロンで navigation を示す。",
        "スイッチはネイティブ input か明確なトグル UI を使う。",
      ],
      constraints: [
        "hover が無いので色だけのリンク風テキストは禁止。",
      ],
      interactions: [
        "active 状態で pressed フィードバックを返す。",
      ],
      detectionNotes: "Playwright の pointer ターゲットサイズ計測。",
      sourceIds: ["wcag-target-size-minimum", "apple-hig-buttons", "material-3"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: [
        "HIG のリスト行パターン（disclosure・Toggle・value）を守る。",
        "borderedProminent は主操作だけに使う。",
      ],
      constraints: [
        "onTapGesture だけの Text は hidden affordance になりやすい。",
      ],
      interactions: [
        "UIKit の UITableViewCell.accessoryType と SwiftUI の disclosure を統一する。",
      ],
      detectionNotes: "VoiceOver でボタン・見出しの読み分けを確認。",
      sourceIds: ["apple-hig-buttons", "apple-hig-layout", "nng-heuristics"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: [
        "Material の ListItem と Switch を設定行の標準にする。",
        "Text だけの clickable は避け、Modifier.clickable は意味のある矩形に。",
      ],
      constraints: [
        "ripple 無しの clickable Text は false affordance の温床。",
      ],
      interactions: [
        "TalkBack で「ボタン」「切り替え」と読まれること。",
      ],
      detectionNotes: "Accessibility Scanner の clickable span 検出。",
      sourceIds: ["android-a11y-apps", "material-3", "wcag-name-role-value"],
    },
  },
  checklist: [
    "画面内で押せる要素と押せない要素が、初見で見分けられるか。同じ見た目の行が違う挙動をしていないか。",
    "詳細画面へ移動する行にシェブロンがあり、切り替える設定にスイッチがあるなど、役割ごとに手がかりが揃っているか。",
    "スワイプや長押しでしか届かない機能に、目に見える入口があるか。無効なボタンには、押せない理由が近くに書かれているか。",
  ],
  relatedThemeIds: ["01", "07", "08", "17"],
  sourceIds: ["nng-heuristics", "wcag-name-role-value", "apple-hig-buttons", "material-3"],
} satisfies CompleteTheme;