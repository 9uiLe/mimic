import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "02",
  slug: "02-crap-principles",
  status: "complete",
  category: "visual-brand",
  title: { ja: "近接・整列・反復・対比", en: "CRAP Principles" },
  summary:
    "画面の要素を「まとまり」「線」「繰り返し」「差」で整理する4つの基本原則。登録フォームを触りながら、それぞれが何を解決するのかを確かめます。",
  tldr: {
    lead: "関係のあるものは近づけ、揃えないものには理由を持たせる",
    body: "CRAP原則は、近接・整列・反復・対比の4つで画面を整理する基本ルールです。ユーザーが「どれとどれが仲間か」「どこから読み始めればいいか」を考えずに済むようになります。",
  },
  sharedPrinciples: [
    "グループの外側の余白は、内側の余白のおよそ2倍以上にする。",
    "画面内の整列線は少なく保ち、中央揃えと左揃えを同じ画面で混ぜない。",
    "違いは思い切ってつけ、わずかな差はミスに見えるので避ける。",
    "同じ役割の部品は、必ず同じコンポーネントから作る。",
  ],
  termIds: [
    "crap-principles",
    "proximity",
    "alignment",
    "repetition",
    "contrast-design",
    "law-of-proximity",
    "law-of-similarity",
  ],
  demos: [
    {
      id: "signup-form",
      title: "具体例① 登録フォーム（4原則を個別に切り替え）",
      caption: "After で4つの原則を1つずつオフにし、どの崩れを防いでいるかを体感できます。",
      file: "demos/SignupFormDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
    {
      id: "settings-list",
      title: "具体例② 設定リスト（近接だけでグループが変わる）",
      caption: "項目の中身は同じで、間隔と見出しだけを変え、近接の強みを比べられます。",
      file: "demos/SettingsListDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ラベルがどの入力欄のものか迷う、ボタンの優先順位がわからない、画面ごとに部品の見た目が違う。要素は並んでいるのに関係が読み取れません。",
    cognitiveOrStructural:
      "ゲシュタルトの近接の法則と類同の法則により、人は近くにあるもの、似ているものを同じ仲間として無意識にまとめます。揃った線は視線の移動を滑らかにし、強い差は注意を引きます。",
    whyItSolves:
      "間隔・線・繰り返し・差を意図どおりに設計すると、ユーザーは読む前に構造を把握でき、枠線や背景色を足さずに整理できます。",
    practicalPrinciples:
      "グループの外側余白は内側の2倍以上にします。整列線は少なく保ち、同じ役割の部品は同じコンポーネントから作ります。",
  },
  engineering: {
    conclusion:
      "ずれや不統一の検知はかなり自動化できるが、「どの要素が仲間か」の判断は自動化できない。整列のずれ、余白のばらつき、同じ役割のスタイル差は座標から見つけられます。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "数pxの整列ずれ",
        detect: "possible",
        autofix: "partial",
        tools: ["レイアウト座標比較", "Playwright"],
        notes: "意図的なインデントまで直す危険あり。",
      },
      {
        target: "余白がスケール外の値",
        detect: "possible",
        autofix: "possible",
        tools: ["トークンLint", "spacing-check"],
        notes: "トークンへ丸め可能。",
      },
      {
        target: "同じ役割の部品のスタイル差",
        detect: "possible",
        autofix: "partial",
        tools: ["コンポーネント使用解析"],
        notes: "役割の同定が必要。",
      },
      {
        target: "グループ分けの意味的な正しさ",
        detect: "impossible",
        autofix: "impossible",
        tools: ["情報設計レビュー"],
        notes: "座標だけでは正しさは決まらない。",
      },
      {
        target: "対比が意図した強さか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["視覚レビュー"],
        notes: "画面全体のバランスで決まる。",
      },
    ],
    rootCauses: [
      "近接は距離ではなく関係で決まる。ラベルと入力欄の対応はコード構造に書かれていないことが多い。",
      "反復は「同じ役割か」が前提だが、役割は見た目からは決まらない。",
      "対比は1要素だけ強めると、別要素との優先順位が崩れる。",
    ],
    realisticApproach:
      "ラベルと入力欄を1つの部品にまとめ、内側と外側の余白をトークンで固定し、整列と反復をコンポーネント構造に埋め込む。",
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
    "各ラベルは、自分の入力欄よりも隣の入力欄に近くなっていないか。",
    "画面内の左端の線は何本あるか。理由のないずれや、中央揃えと左揃えの混在がないか。",
    "同じ役割の入力欄・ボタン・カードが、角丸・枠線・余白まで同じ見た目になっているか。",
  ],
  relatedThemeIds: ["01", "03", "04", "05"],
  sourceIds: [
    "nng-visual-hierarchy",
    "material-3-layout",
    "apple-hig-layout",
    "wcag-name-role-value",
  ],
} satisfies CompleteTheme;
