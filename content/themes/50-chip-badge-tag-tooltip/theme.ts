import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "50",
  slug: "50-chip-badge-tag-tooltip",
  status: "complete",
  category: "components-craft",
  title: { ja: "Chip / Badge / Tag / Tooltip", en: "Chip / Badge / Tag / Tooltip" },
  summary: "短い補助情報を、操作できるか・常時見えるかで部品を分ける。",
  tldr: {
    lead: "押せる Chip と押せない Tag を同じ見た目にしない",
    body: "Chip はピル＋枠＋44ptヒット、Tag は小角丸の静的ラベル。Badge は99+とドット使い分け、重要条件はホバー専用 Tooltip に入れない。",
  },
  sharedPrinciples: [
    "Chip と Tag は形状トークンを分ける。",
    "赤数値バッジは要対応件数のみ。",
    "100以上は 99+ に丸める。",
    "タッチ端末ではタップ展開のヘルプを用意する。",
  ],
  termIds: [
    "filter-input-chip",
    "status-tag-lozenge",
    "numeric-dot-badge",
    "tooltip-toggletip",
    "signifier-collision",
  ],
  demos: [
    {
      id: "chip-badge-tag",
      title: "具体例：Chip / Badge / Tag / Tooltip の Before / After",
      caption: "偽アフォーダンス・バッジ乱用・hover 専用条件との対比を触って確認できます。",
      file: "demos/ChipBadgeTagDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "同じピル形状は無駄タップを誘発し、赤バッジ乱用は通知を無視させ、hover 専用 Tooltip はスマホで読めない。",
    cognitiveOrStructural:
      "形状は操作可否のシグニファイア。件数バッジは優先度、補足は到達可能性が重要。",
    whyItSolves:
      "幾何ルールと型分離は説明なしで押せるか伝え、インライン＋タップヘルプは全端末で条件に届ける。",
    practicalPrinciples:
      "DSChip と DSTag を別型にし、Badge フォーマットを一元化、coarse pointer では Tooltip を出さない。",
  },
  engineering: {
    conclusion: "分離・99+・ヒット領域は自動化可能。バッジ価値とタグ過多は人間判断。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "Tag への onTap",
        detect: "possible",
        autofix: "impossible",
        tools: ["型"],
        notes: "Chip へ誘導。",
      },
      {
        target: "99+ 未適用",
        detect: "possible",
        autofix: "possible",
        tools: ["formatNumericBadge"],
        notes: "DSBadge 内部で丸める。",
      },
      {
        target: "title のみ Tooltip",
        detect: "possible",
        autofix: "impossible",
        tools: ["ESLint"],
        notes: "インライン化提案。",
      },
    ],
    rootCauses: ["通知の重要度はプロダクト判断。", "タグ過多はレイアウト文脈。"],
    realisticApproach: "型と Lint で守り、バッジとタグ数はレビューする。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["eslint"],
      impossibleReason: "コピー。",
      guardrails: ["chip=button tag=span"],
      codeExample: {
        language: "css",
        title: "tokens",
        source: `.chip { border-radius: 9999px; } .tag { border-radius: 4px; }`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "possible",
      autofix: "partial",
      tools: ["playwright"],
      impossibleReason: "必須条件の位置。",
      guardrails: ["no hover-only"],
      codeExample: {
        language: "typescript",
        title: "badge",
        source: `count > 99 ? "99+" : String(count)`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["swiftui"],
      impossibleReason: "バッジ色。",
      guardrails: ["Capsule vs RoundedRect"],
      codeExample: {
        language: "swift",
        title: "DSChip",
        source: `Button(action:) { }.buttonStyle(.plain)`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["compose"],
      impossibleReason: "タグ色。",
      guardrails: ["FilterChip vs AssistChip"],
      codeExample: {
        language: "kotlin",
        title: "Chip",
        source: `FilterChip(selected, onClick, label = { Text() })`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: ["hover tooltip 短く。"],
      constraints: ["重要情報は常時表示。"],
      interactions: ["focus で tooltip。"],
      detectionNotes: "title attr lint。",
      sourceIds: ["material-3-chips", "wcag-name-role-value"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: ["タップヘルプ。"],
      constraints: ["44px chip hit。"],
      interactions: ["ポップオーバー開閉。"],
      detectionNotes: "pointer coarse。",
      sourceIds: ["wcag-target-size-minimum", "material-3-chips"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: ["DSChip/DSTag。"],
      constraints: ["frame min 44。"],
      interactions: ["チェック付き chip。"],
      detectionNotes: "型分離。",
      sourceIds: ["apple-hig", "material-3-chips"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: ["Material chips。"],
      constraints: ["48dp。"],
      interactions: ["フィルタトグル。"],
      detectionNotes: "clickable フラグ。",
      sourceIds: ["material-3-chips", "material-3-accessibility"],
    },
  },
  checklist: [
    "Chip と Tag が見た目と型で分離されているか。",
    "数値バッジが要対応のみで 99+ か。",
    "重要条件がモバイルで読めるか。",
  ],
  relatedThemeIds: ["01", "41", "48", "49"],
  sourceIds: ["material-3-chips", "wcag-name-role-value", "wcag-target-size-minimum"],
  designEngineering: {
    verdict:
      "形状・バッジ丸め・ヒット拡張・ポインタ分岐は決定論的。通知設計とタグ密度は人が決める。",
    summary: "chip radius 9999 H_hit>=44; tag radius 4..6; display=99+; dot 8pt; coarse→tap help。",
    formalizableShare: 0.9,
    definitions: [
      { term: "MICRO_COMPONENT_TOKENS", meaning: "chip/tag/badge の半径と最小高さの閉じた定義。" },
      { term: "formatNumericBadge", meaning: "count<=0 null, >99 → '99+'。" },
    ],
    codeExample: {
      language: "typescript",
      title: "Badge とトークン",
      source: `export function formatNumericBadge(count: number, cap = 99) {
  if (count <= 0) return null;
  return count > cap ? String(cap) + "+" : String(count);
}
export const MICRO = {
  chip: { radius: 9999, minHit: 44 },
  tag: { radius: 4, interactive: false },
} as const;`,
    },
    boundary: {
      computable: ["形状分離", "99+", "ドット8pt", "ヒット44", "coarse pointer 分岐"],
      tunable: ["chip 視覚高さ 32 vs 34"],
      humanJudgment: ["赤バッジを付けるか", "タグ最大個数", "ツールチップ文言の必須性"],
    },
    lanes: { android: { notes: "48dp touch。", formula: "H_hit >= 48dp" } },
  },
} satisfies CompleteTheme;
