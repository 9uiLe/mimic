import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "59",
  slug: "59-tabs-accordion-stepper",
  status: "complete",
  category: "components-craft",
  title: {
    ja: "タブ・アコーディオン・ステッパーの設計",
    en: "Tabs / Accordion / Stepper",
  },
  summary: "同じ階層の切替、段階的な開閉、手順の進行を部品ごとに分ける。",
  tldr: {
    lead: "3つの部品は「情報の関係性」で使い分ける：並列なら Tabs、補足なら Accordion、順序なら Stepper",
    body: "Tabs は2段折り返し禁止・4個超は横スクロール、Accordion は行全体タップ・複数同時展開を基本、Stepper は完了・現在・未到達の3状態を明示する。",
  },
  sharedPrinciples: [
    "同じ階層の視点切替は Tabs、読む人だけが開く補足は Accordion、決まった順序の入力は Stepper。",
    "タブバーは1行固定。項目が多いときは横スクロールし折り返さない。",
    "アコーディオンは見出し行全体を 44pt 以上のタップ領域にし、比較のため複数同時展開を基本とする。",
    "ステッパーは完了済みのみ戻れる。未到達ステップへの飛び越しは禁止する。",
  ],
  termIds: [
    "parallel-view-tabs",
    "accordion-disclosure",
    "linear-progress-stepper",
    "tablist-active-indicator",
    "stage-disclosure-pattern",
  ],
  demos: [
    {
      id: "tabs-accordion-stepper",
      title: "具体例：Tabs / Accordion / Stepper の Before / After",
      caption:
        "部品種別と Before / After を切り替え、タップ領域・折り返し・開閉状態・進捗表現の差を比較できます。",
      file: "demos/TabsAccordionStepperDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "すべてを縦に並べると文字の壁になり目的の情報に辿り着けない。タブの2段折り返しは見出しと本文の空間対応を壊し、排他アコーディオンとステップ不明のフローは現在地と記憶を奪う。",
    cognitiveOrStructural:
      "段階的開示は認知負荷とスクロール疲労を抑えるが、部品ごとのメンタルモデルが違う。1行タブは隣接関係を守り、独立展開のアコーディオンは比較閲覧を支え、3状態ステッパーは残り道のりを可視化する。",
    whyItSolves:
      "視界の情報量を1塊に絞ることで走査コストを下げ、固定レイアウトと状態ガードで空間ジャンプと誤操作を防ぐ。",
    practicalPrinciples:
      "tabLayoutMode で fixed と scrollable を切替、openIds は Set で独立管理、stepStatus と maxReached で遷移を制限する。",
  },
  engineering: {
    conclusion:
      "2段折り返し・当たり判定不足・ARIA 欠落・ステップ飛び越しは検知可能。部品選択とラベルは人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "Tabs が2段以上に折り返されている",
        detect: "possible",
        autofix: "possible",
        tools: ["Playwright getBoundingClientRect", "flex-wrap lint"],
        notes: "Tablist 子要素の top が一致するか検査し nowrap + overflow-x を強制できる。",
      },
      {
        target: "Accordion トリガーが 44pt 未満またはアイコンのみ",
        detect: "possible",
        autofix: "possible",
        tools: ["design:gate", "axe"],
        notes: "行幅・高さと aria-expanded を検査可能。",
      },
      {
        target: "Stepper で未到達ステップへ飛び越せる",
        detect: "possible",
        autofix: "possible",
        tools: ["状態遷移テスト"],
        notes: "target > maxReached の遷移が拒否されるか検証。",
      },
      {
        target: "Tabs / Accordion / Stepper のどれを選ぶべきか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["情報設計レビュー"],
        notes: "並列・補足・順序は業務文脈で決まる。",
      },
    ],
    rootCauses: [
      "タブの分類と項目数はドメイン知識に依存する。",
      "単一展開アコーディオンをデフォルトにすると比較 UX が壊れる設計判断が必要。",
    ],
    realisticApproach:
      "レイアウト・ヒット領域・ARIA・遷移ガードを CI で守り、情報構造はレビューする。",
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
    "Tabs が狭い画面で2段折り返されておらず、項目が多い場合は1行横スクロール＋44pt 以上か。",
    "Accordion は見出し行全体がタップでき、別項目を開いても既読が勝手に閉じないか。",
    "Stepper は完了・現在・未到達が形と記号で区別でき、完了済みへ戻れるか。",
  ],
  relatedThemeIds: ["14", "44", "49", "17"],
  sourceIds: [
    "wai-aria-tabs-pattern",
    "wai-aria-disclosure-pattern",
    "nng-progressive-disclosure",
    "wcag-target-size-minimum",
  ],
  designEngineering: {
    verdict:
      "固定 vs スクロール・当たり判定・独立展開・線形ステップ遷移は設計可能。タブ分割とラベルは人が決める。",
    summary:
      "N<=min(4,floor(W/W_minTab))→Fixed else Scrollable（W_minTab=72）；H_hit>=44；openIds:Set；status done|current|upcoming、遷移 i<=maxReached。",
    formalizableShare: 0.88,
    definitions: [
      {
        term: "tabLayoutMode",
        meaning: "count<=min(4,floor(W_avail/72)) なら fixed、 else scrollable。",
      },
      { term: "openIds", meaning: "Accordion の展開集合。基本は Set<Id> で独立展開。" },
      { term: "maxReached", meaning: "Stepper で戻れる最大インデックス。未到達への jump は拒否。" },
    ],
    codeExample: {
      language: "typescript",
      title: "タブレイアウトとステッパー遷移",
      source: `function tabLayoutMode(wAvail: number, count: number, wMinTab = 72): "fixed" | "scrollable" {
  const maxFixed = Math.floor(wAvail / wMinTab);
  return count <= Math.min(4, maxFixed) ? "fixed" : "scrollable";
}
function canJumpTo(target: number, current: number, maxReached: number): boolean {
  return target >= 0 && target <= maxReached && target !== current;
}`,
    },
    boundary: {
      computable: [
        "fixed vs scrollable 閾値",
        "タブ・アコーディオン最小高さ 44pt",
        "独立展開の状態空間",
        "ステッパー3状態と遷移ガード",
      ],
      tunable: ["W_minTab 72 vs 64", "最大固定タブ数 4"],
      humanJudgment: ["タブで分けるか1画面か", "排他アコーディオンにするか", "ステップ数とラベル"],
    },
    lanes: {
      "web-desktop": {
        notes: "Roving tabindex と tabpanel 紐付け。",
        formula: "flex-wrap: nowrap",
      },
      "web-mobile": {
        notes: "横スクロールと -webkit-overflow-scrolling。",
        formula: "min-height: 44px",
      },
      ios: {
        notes: "GeometryReader で fitsFixed 判定。",
        formula: "width/count >= 72",
      },
      android: {
        notes: "ScrollableTabRow と stepper semantics。",
        formula: "H_hit >= 48dp",
      },
    },
  },
} satisfies CompleteTheme;
