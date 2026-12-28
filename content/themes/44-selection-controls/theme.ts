import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "44",
  slug: "44-selection-controls",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "Checkbox・Radio・Switch・Segmented",
    en: "Checkbox, Radio, Switch, Segmented",
  },
  summary: "複数選択・単一選択・即時切替・表示切替の部品を取り違えない。",
  tldr: {
    lead: "「いつ反映されるか」と「いくつ選べるか」で部品を選ぶ",
    body: "即時のオン・オフはスイッチ、送信まで保留する複数選択はチェックボックス、排他的な1つはラジオ、2〜4個の短い切り替えはセグメンテッドです。行全体を 44pt 以上のタップ対象にし、親チェックボックスは Indeterminate で一部選択を示します。",
  },
  sharedPrinciples: [
    "スイッチは即時反映、チェックボックスは遅延反映、と意味を固定する。",
    "印が小さくてもラベル込みの行全体をタップ対象にする。",
    "値の状態×操作状態の見た目を網羅する。",
    "四角・丸・ピル・バーの形で種類を見分けさせる。",
  ],
  termIds: [
    "selection-controls",
    "checkbox-indeterminate",
    "immediate-vs-deferred-commit",
    "selection-segmented-control",
    "control-hit-expansion",
  ],
  demos: [
    {
      id: "selection-controls-panel",
      title: "具体例：通知設定の Before / After",
      caption:
        "Before / After を切り替え、スイッチ・チェックボックス・ラジオ・セグメンテッドを実際に操作して使い分けを比べられます。",
      file: "demos/SelectionControlsDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "即時設定にチェックボックスを使うと保存が必要か分からず、スイッチ下の保存ボタンは期待とズレます。小さな印だけがタップ対象だと押し損ね、親に中間状態がないと一部選択が見えません。",
    cognitiveOrStructural:
      "スイッチは切り替えた瞬間に効くと期待され、チェックボックスは提出前の印付けと結びつきます。形の慣習が意味を予告します。",
    whyItSolves:
      "反映タイミングと部品を一致させ、行全体を対象にし、Indeterminate で子の状態を親に集約します。",
    practicalPrinciples:
      "ラベルはオンで起きることを肯定形で書き、グループには fieldset/legend または accessibility グループを付ける。",
  },
  engineering: {
    conclusion:
      "当たり判定の小ささ・中間状態欠落は検知できるが、部品選択が反映タイミングに合うかは仕様判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "タップ対象が 44pt 未満",
        detect: "possible",
        autofix: "partial",
        tools: ["bounding box"],
        notes: "行全体で広げられる。",
      },
      {
        target: "親の indeterminate 欠落",
        detect: "partial",
        autofix: "partial",
        tools: ["ARIA aria-checked=mixed"],
        notes: "親子関係の検出が難しい場合あり。",
      },
      {
        target: "部品と反映タイミングの不一致",
        detect: "impossible",
        autofix: "impossible",
        tools: ["仕様レビュー"],
        notes: "コードだけでは読めない。",
      },
    ],
    rootCauses: [
      "反映タイミングは仕様に書かれていないことが多い。",
      "否定形ラベルは機械検査しにくい。",
      "当たり判定拡張が隣行と重なることがある。",
    ],
    realisticApproach: "寸法と indeterminate を自動化し、部品選択はレビューで守る。",
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
    },
    "web-mobile": {
      status: "applies",
      role: "core",
    },
    ios: {
      status: "applies",
      role: "core",
    },
    android: {
      status: "applies",
      role: "core",
    },
  },
  checklist: [
    "即時設定にスイッチ、保留する複数選択にチェックボックス、排他にラジオかセグメンテッドか。不要な保存ボタンはないか。",
    "行全体が 44pt 以上で、ラベルタップでも反応するか。",
    "親チェックボックスが一部選択で Indeterminate を示し、形で種類が見分けられるか。",
  ],
  relatedThemeIds: ["01", "09", "17", "39"],
  sourceIds: [
    "material-3-switch",
    "material-3-checkbox",
    "wcag-target-size-minimum",
    "wcag-name-role-value",
  ],
  designEngineering: {
    verdict:
      "形状比率・当たり判定・状態組み合わせ・親子集約は定義できる。部品選択とラベルは人が判断する。",
    summary:
      "W_track ≈ 1.7×H_track、H_hit = max(44, H_row)、checkbox 3×4 状態、parent(children) で indeterminate。",
    formalizableShare: 0.66,
    definitions: [
      { term: "H_track", meaning: "スイッチのトラック高さ。目安 31pt。" },
      { term: "H_hit", meaning: "行全体または印の当たり判定。max(44, 見た目)。" },
      {
        term: "parent",
        meaning: "子 checked 数から unchecked | checked | indeterminate を決める。",
      },
    ],
    codeExample: {
      language: "typescript",
      title: "親チェックボックスの集約",
      source: `type Value = "unchecked" | "checked" | "indeterminate";
function parentValue(children: Value[]): Value {
  const n = children.filter((c) => c === "checked").length;
  if (n === 0) return "unchecked";
  if (n === children.length) return "checked";
  return "indeterminate";
}`,
    },
    boundary: {
      computable: [
        "スイッチ W/H 比",
        "行 min-height 44",
        "checkbox 12 状態の定義",
        "親 indeterminate 規則",
      ],
      tunable: ["つまみの inset", "セグメント項目数 2〜4"],
      humanJudgment: ["即時か保留か", "ラベルの肯定形", "既定値とグループ分け"],
    },
    lanes: {
      ios: { notes: "Toggle.onChange で即時保存。", formula: "W_track ≈ 1.7 × H_track" },
      android: { notes: "TriStateCheckbox と Switch。", formula: "minTouch = 48dp" },
    },
  },
} satisfies CompleteTheme;
