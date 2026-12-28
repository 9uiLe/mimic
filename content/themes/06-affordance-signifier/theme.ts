import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "06",
  slug: "06-affordance-signifier",
  status: "complete",
  category: "interaction-motion",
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
    conclusion: "構造上の矛盾は検知できるが、「そう見えるか」は機械には判定しきれない。",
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
    "画面内で押せる要素と押せない要素が、初見で見分けられるか。同じ見た目の行が違う挙動をしていないか。",
    "詳細画面へ移動する行にシェブロンがあり、切り替える設定にスイッチがあるなど、役割ごとに手がかりが揃っているか。",
    "スワイプや長押しでしか届かない機能に、目に見える入口があるか。無効なボタンには、押せない理由が近くに書かれているか。",
  ],
  relatedThemeIds: ["01", "07", "08", "17"],
  sourceIds: ["nng-heuristics", "wcag-name-role-value", "apple-hig-buttons", "material-3"],
} satisfies CompleteTheme;
