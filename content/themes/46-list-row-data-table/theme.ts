import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "46",
  slug: "46-list-row-data-table",
  status: "complete",
  category: "components-craft",
  title: { ja: "List Row & Data Table", en: "List Row & Data Table" },
  summary: "一覧行と表で、比較・走査・操作の密度を設計する。",
  tldr: {
    lead: "リストは視線の縦軸を揃える装置、テーブルは多次元を比較する装置",
    body: "モバイルのリスト行は Leading＋2行階層＋等幅数字の Trailing とインセット罫線で走査を速くする。列の合計最小幅が画面を超えたらカード/KV へリフローし、6列圧縮による折り返し崩壊を避ける。",
  },
  sharedPrinciples: [
    "金額・件数・時刻は tabular-nums と末尾揃えで桁を揃える。",
    "アイコン付きリストの区切り線はテキスト起点へインセットする。",
    "行高は 44pt 以上（2行なら 56〜64pt）で誤タップを防ぐ。",
    "狭い幅では表を捨てて 1レコード1カードの KV 行へ切り替える。",
  ],
  termIds: [
    "list-row-anatomy",
    "inset-hairline-divider",
    "disclosure-indicator",
    "tabular-figures",
    "responsive-table-reflow",
  ],
  demos: [
    {
      id: "list-row-data-table",
      title: "具体例：リスト行とデータテーブルの Before / After",
      caption:
        "リスト行とテーブルを切り替え、行高・罫線・桁揃え・モバイル幅でのリフローの差を比較できます。",
      file: "demos/ListRowDataTableDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "全幅の濃い罫線と詰め込み1行は走査を遅くし、プロポーショナル数字は金額比較を難しくする。PC向け多列表をスマホ幅に縮小すると列が潰れて可読性が崩壊する。",
    cognitiveOrStructural:
      "人は縦の視覚レールに沿ってスキャンする。桁位置が揃うと大小を数字だけで比較でき、列比較が不要な幅ではカードの方が記憶負荷が低い。",
    whyItSolves:
      "インセット罫線と3スロット構造は視線の軸を固定し、tabular-nums は比較コストを下げ、リフローは横スクロール迷子を防ぐ。",
    practicalPrinciples:
      "共通 ListRow で inset と最小高さを計算し、Amount 型で等幅数字を強制する。テーブルは minColWidth の合計で presentation を切り替える。",
  },
  engineering: {
    conclusion:
      "行高・等幅数字・インセット・溢れ幅は検知可能。列の優先度とリフロー選択は文脈判断が必要。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "リスト行高 44pt 未満",
        detect: "possible",
        autofix: "partial",
        tools: ["Playwright bounding box", "axe target-size"],
        notes: "共通 Row コンポーネントで minHeight を固定できる。",
      },
      {
        target: "金額列の tabular-nums 欠落",
        detect: "possible",
        autofix: "possible",
        tools: ["computed style", "typography-check"],
        notes: "AmountText 型で一元管理。",
      },
      {
        target: "モバイル幅での多列表圧縮",
        detect: "possible",
        autofix: "partial",
        tools: ["レスポンシブスナップショット", "水平スクロール検知"],
        notes: "閾値式で card-kv へ切替可能。",
      },
      {
        target: "どの列をモバイルで残すか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["デザインレビュー"],
        notes: "比較タスクの有無は業務文脈による。",
      },
    ],
    rootCauses: [
      "列優先度はデータ型だけでは分類できない。",
      "ディスクロージャの要否は IA（階層移動か）に依存する。",
      "店舗名省略ルールはドメイン知識が要る。",
    ],
    realisticApproach: "寸法・桁揃え・リフロー閾値は CI で守り、列設計とコピーはレビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["axe", "Playwright"],
      impossibleReason: "どの列を主情報にするかはタスク依存。",
      guardrails: ["tabular-nums を金額列に適用する。", "ホバー行はコントラストを過剰に上げない。"],
      codeExample: {
        language: "css",
        title: "等幅数字と末尾揃え",
        source: `.amount {
  text-align: end;
  font-variant-numeric: tabular-nums;
}`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["Playwright 390px"],
      impossibleReason: "1行に載せる情報量の上限は文脈判断。",
      guardrails: [
        "sum(minColWidth) > viewport なら card-kv へリフロー。",
        "行全体をタップターゲットにする。",
      ],
      codeExample: {
        language: "typescript",
        title: "リフロー閾値",
        source: `function resolveTablePresentation(required: number, available: number) {
  return required <= available ? "table" : "card-kv";
}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["SwiftUI Preview", "Accessibility Inspector"],
      impossibleReason: "リスト vs 表の選択は画面目的による。",
      guardrails: [
        "listRowSeparatorLeading を dividerInset で揃える。",
        "金額に monospacedDigit() を使う。",
      ],
      codeExample: {
        language: "swift",
        title: "インセット区切り",
        source: `.alignmentGuide(.listRowSeparatorLeading) { _ in dividerInsetLeading }`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Compose UI Test"],
      impossibleReason: "カード内 KV の項目選びは業務依存。",
      guardrails: [
        "HorizontalDivider の startIndent でインセット。",
        "LazyColumn 行に heightIn(min = 48.dp)。",
      ],
      codeExample: {
        language: "kotlin",
        title: "Compose リスト行",
        source: `ListItem(headlineContent = { Text(title) }, supportingContent = { Text(sub) })`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "広い幅では表の列比較を活かし、行ホバーは控えめに。",
        "金額列は tabular-nums と右揃え。",
      ],
      constraints: ["ゼブラは行追跡が難しいときだけ。", "全幅濃線の乱用を避ける。"],
      interactions: ["キーボードで行フォーカスと Enter 起動。", "列ヘッダでソート可能なら示す。"],
      detectionNotes: "axe と Playwright で行高・font-variant-numeric を確認。",
      sourceIds: ["wcag-reflow", "mdn-font-variant-numeric", "material-3-lists"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "3スロット＋インセット罫線で縦軸を固定。",
        "6列圧縮ではなくカード/KV リフロー。",
      ],
      constraints: ["360〜390px で折り返し崩れを出さない。", "44px 行高。"],
      interactions: ["行タップで詳細へ。", "› は遷移行のみ。"],
      detectionNotes: "390px スナップショットと target-size。",
      sourceIds: ["wcag-target-size-minimum", "wcag-reflow", "material-3-lists"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["List セパレータ inset。", "monospacedDigit で金額。"],
      constraints: ["Dynamic Type で2行タイトル。", "44pt 最小行高。"],
      interactions: ["スワイプアクションは標準と整合。", "VoiceOver で trailing を読む。"],
      detectionNotes: "alignmentGuide と frame 計測。",
      sourceIds: ["apple-hig-layout", "apple-hig-typography"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["ListItem スロット固定。", "48dp タップ。"],
      constraints: ["フォントスケール時の行高。", "表は狭い幅でカードへ。"],
      interactions: ["Ripple で行反応。", "TalkBack で headline/trailing。"],
      detectionNotes: "UI Test で semantics と高さ。",
      sourceIds: ["material-3-lists", "material-3-layout"],
    },
  },
  checklist: [
    "金額・件数に tabular-nums と右揃えがあるか。",
    "区切り線がテキスト起点にインセットされているか。",
    "390px で多列表が潰れずカード/KV または固定列で読めるか。",
  ],
  relatedThemeIds: ["09", "17", "37", "41"],
  sourceIds: [
    "wcag-target-size-minimum",
    "wcag-reflow",
    "mdn-font-variant-numeric",
    "material-3-lists",
  ],
  designEngineering: {
    verdict:
      "行高・インセット・等幅数字・リフロー閾値は式で設計できる。列優先度と情報の引き算は人が決める。",
    summary:
      "H_row は行数で 44/56/72pt、dividerInsetLeading = pad + icon + gap、tabular-nums 必須、sum(minColWidth) > viewport で card-kv。",
    formalizableShare: 0.8,
    definitions: [
      { term: "H_row", meaning: "最小行高。1行44pt、2行56pt、3行72pt。" },
      { term: "dividerInsetLeading", meaning: "区切り線の左端。padLeading + iconWidth + gap。" },
      { term: "Reflow", meaning: "requiredWidth > viewport なら table から card-kv へ。" },
    ],
    codeExample: {
      language: "typescript",
      title: "リスト行とテーブルリフロー",
      source: `export function computeListRowLayout(m: {
  padLeading: number;
  iconWidth: number;
  gap: number;
  lineCount: 1 | 2 | 3;
}) {
  const minHeight = m.lineCount === 1 ? 44 : m.lineCount === 2 ? 56 : 72;
  const dividerInsetLeading =
    m.iconWidth > 0 ? m.padLeading + m.iconWidth + m.gap : m.padLeading;
  return { minHeight, dividerInsetLeading };
}

export function resolveTablePresentation(minColWidths: number[], viewport: number, pad = 32) {
  const required = minColWidths.reduce((a, b) => a + b, 0);
  return required <= viewport - pad ? "table" : "card-kv";
}`,
    },
    boundary: {
      computable: [
        "最小行高 44/56/72pt",
        "インセット罫線位置",
        "tabular-nums 適用",
        "リフロー閾値",
        "titleLines <= 2",
      ],
      tunable: ["icon 36pt vs 40pt", "gap 8 vs 12", "sticky-first-col の許容倍率"],
      humanJudgment: [
        "モバイルで残す列と隠す列",
        "› を付けるかインライン展開か",
        "長い店舗名の省略 vs 2行折り返し",
      ],
    },
    lanes: {
      ios: {
        notes: "listRowSeparatorLeading と monospacedDigit。",
        formula: "inset = 16 + 36 + 12",
      },
      android: {
        notes: "startIndent と tnum。",
        formula: "H_row >= 48dp on two-line rows",
      },
    },
  },
} satisfies CompleteTheme;
