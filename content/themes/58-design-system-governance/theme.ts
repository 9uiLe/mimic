import type { CompleteTheme } from "../../../schema/theme";

const GOVERNANCE_TS = `export const DEPRECATION_WEEKS_MIN = 8;

export function adoptionRate(migrated: number, total: number): number {
  if (total <= 0) return 0;
  return migrated / total;
}

export function blastRadius(legacyUsages: number, totalSites: number): number {
  if (totalSites <= 0) return 0;
  return legacyUsages / totalSites;
}

export function safeToSunset(
  legacyUsages: number,
  weeksElapsed: number,
  adoption: number,
): boolean {
  return legacyUsages === 0 && weeksElapsed >= DEPRECATION_WEEKS_MIN && adoption >= 1;
}`;

const SWIFT_DEPRECATED = `@available(*, deprecated, renamed: "AppButton(role:label:)", message: "2027-03 廃止。scripts/migrate-button.sh で置換")
public struct LegacyPrimaryButton: View {
  let title: String
  let action: () -> Void
  public var body: some View {
    AppButton(role: .primary, label: title, action: action)
  }
}`;

export const theme = {
  id: "58",
  slug: "58-design-system-governance",
  status: "complete",
  category: "systems-quality",
  title: {
    ja: "デザインシステムの運用・ガバナンスと移行戦略",
    en: "Design System Governance",
  },
  summary:
    "部品の採用、例外、廃止、移行を個人判断ではなく運用で回す。破壊的変更・シャドーフォーク・トークンドリフトを数値とプロセスで抑えます。",
  tldr: {
    lead: "DS は完成品ではなく社内プロダクト。例外の出口と移行コスト削減が命",
    body: "Escape Hatch と 3 回ルールでフォークを正規化し、Deprecation → Codemod → Sunset で破壊的変更を段階化する。採用率 A と破壊半径 B を週次計測し、残存 0 と非推奨期間後だけ削除する。",
  },
  sharedPrinciples: [
    "共通 API 変更は @deprecated と移行ガイド（可能なら Codemod）をセットで出す。",
    "無断コピペの代わりに Escape Hatch を明示し、再利用が増えたら昇格する。",
    "新規 PR だけ旧 API・生トークンをラチェット禁止し、既存はベースライン登録する。",
    "Sunset は legacyUsages === 0 かつ非推奨ウィンドウ経過後に限る。",
  ],
  termIds: [
    "ds-governance-model",
    "escape-hatch-promotion",
    "shadow-fork-drift",
    "deprecation-sunset-lifecycle",
    "adoption-rate-coverage",
    "codemod-migration-blast",
  ],
  demos: [
    {
      id: "governance-migration",
      title: "具体例：シャドーフォーク vs 段階的廃止と移行シミュレータ",
      caption:
        "Before / After と Step 1〜3 を切り替え、採用率・破壊半径・Sunset 判定の式を確認できます。",
      file: "demos/GovernanceMigrationDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "ルールだけ厳しくするとシャドーフォークが増え、緩すぎるとトークンが割れる。予告なき破壊的変更は信頼を失います。",
    cognitiveOrStructural:
      "機能チームは期限とコストで動く。移行コストを DS 側が引き受けないと、各自がコピーして最適化します。",
    whyItSolves:
      "段階的廃止と Codemod は一括移行を可能にし、採用率の可視化はドリフトを早く見つけます。Escape Hatch は実験速度と統一の両立口です。",
    practicalPrinciples:
      "非推奨 → 自動変換 → 利用 0 確認 → 削除。3 回ルールで昇格。トークン SSOT とラチェット Lint。",
  },
  engineering: {
    conclusion:
      "非推奨残存・生カラー・採用率は AST で自動化できる。昇格判断と例外の寿命は人間が決める。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "非推奨 API の新規 import",
        detect: "possible",
        autofix: "partial",
        tools: ["ESLint ratchet", "SwiftLint"],
        notes: "ベースライン JSON で既存のみ許容。",
      },
      {
        target: "生 hex / 生余白",
        detect: "possible",
        autofix: "partial",
        tools: ["Stylelint", "hex-check"],
        notes: "トークン以外のリテラルを CI で落とす。",
      },
      {
        target: "DS 採用率",
        detect: "possible",
        autofix: "impossible",
        tools: ["ts-morph 週次集計"],
        notes: "標準コンポーネント import 比率。",
      },
      {
        target: "Codemod で機械置換可能な呼び出し",
        detect: "possible",
        autofix: "possible",
        tools: ["jscodeshift", "swift-syntax"],
        notes: "単純な Props リネームは PR 自動化。",
      },
      {
        target: "Escape Hatch の昇格判断",
        detect: "impossible",
        autofix: "impossible",
        tools: ["デザインシステム委員会"],
        notes: "再利用見込みと保守コストの合議。",
      },
      {
        target: "プロダクト戦略に応じた例外期限",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ロードマップ判断"],
        notes: "実験終了時期はコードからは読めない。",
      },
    ],
    rootCauses: [
      "移行コストを利用側に押し付けるとシャドーフォークが増える。",
      "採用率が見えないとドリフトに気づくのが遅れる。",
    ],
    realisticApproach:
      "Lint ラチェットと採用率ダッシュボードで劣化を止め、Codemod とラッパーで移行を安くする。昇格は 3 回ルールで合議。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["ESLint", "jscodeshift", "Style Dictionary"],
      impossibleReason: "どの例外を永続化するかは事業判断。",
      guardrails: ["Design Tokens JSON を SSOT にする。", "deprecated import のラチェット。"],
      codeExample: {
        language: "typescript",
        title: "採用率と Sunset 判定",
        source: GOVERNANCE_TS,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "同じ AST 集計"],
      impossibleReason: "モバイル固有の一時 UI でも SSOT は共通。",
      guardrails: ["生 CSS を増やさず Escape Hatch をタグする。"],
      codeExample: {
        language: "javascript",
        title: "JSDoc 非推奨",
        source: `/** @deprecated use AppButton */
export function PrimaryButton() {}`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["@available deprecated", "swift-syntax"],
      impossibleReason: "Fix-it 対象外の複雑 API は人手。",
      guardrails: ["ラッパーで新 API へ委譲", "Color Asset 自動生成"],
      codeExample: {
        language: "swift",
        title: "非推奨ラッパー",
        source: SWIFT_DEPRECATED,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["@Deprecated ReplaceWith", "OpenRewrite"],
      impossibleReason: "マルチモジュールビルドで置換順序が絡む。",
      guardrails: ["Compose Theme は生成のみ編集可", "生 Color 拒否"],
      codeExample: {
        language: "kotlin",
        title: "ReplaceWith",
        source: `@Deprecated("Use AppButton", ReplaceWith("AppButton(primary, onClick)"))
fun LegacyPrimaryButton(onClick: () -> Unit) {}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "core",
      principles: [
        "CHANGELOG と semver で破壊的変更を明示する。",
        "Storybook に非推奨と置換先を載せる。",
      ],
      constraints: ["新規 PR で deprecated コンポーネントを増やさない。"],
      interactions: ["ドキュメントから Codemod スクリプトへリンクする。"],
      detectionNotes: "週次採用率レポートと ESLint ratchet を CI に接続。",
      sourceIds: ["material-3", "design-tokens-w3c-community", "nathan-curtis-ds-team-models"],
    },
    "web-mobile": {
      status: "applies",
      role: "applies",
      principles: ["モバイルも同じトークン SSOT を参照する。"],
      constraints: ["390px で移行ガイド文が読める行長。"],
      interactions: ["Escape Hatch に期限ラベルを付ける。"],
      detectionNotes: "390×844 でガバナンスデモのメーターがクリップしないこと。",
      sourceIds: ["wcag-reflow", "design-tokens-w3c-community"],
    },
    ios: {
      status: "applies",
      role: "applies",
      principles: ["Xcode 警告をゼロにしてから Sunset。"],
      constraints: ["Local 例外はモジュール名を冠する。"],
      interactions: ["Fix-it で新 API へ誘導。"],
      detectionNotes: "deprecated シンボルカウントを CI バッジ化。",
      sourceIds: ["apple-hig", "nathan-curtis-ds-team-models"],
    },
    android: {
      status: "applies",
      role: "applies",
      principles: ["ReplaceWith で機械置換を促す。"],
      constraints: ["Dynamic Color と brand の役割混同を防ぐ。"],
      interactions: ["Snackbar 文言変更も移行スクリプト対象に含める。"],
      detectionNotes: "モジュール別 import 比率を週次集計。",
      sourceIds: ["material-3", "android-compose-a11y"],
    },
  },
  checklist: [
    "API 変更に @deprecated・移行ガイド・可能なら Codemod を添えたか。",
    "標準に収まらない UI を無断コピペせず Escape Hatch として明示したか。",
    "新規 PR で生カラー・非推奨部品が増えていないか CI で止められるか。",
  ],
  relatedThemeIds: ["15", "52", "41", "38", "50"],
  sourceIds: [
    "material-3",
    "nathan-curtis-ds-team-models",
    "design-tokens-w3c-community",
    "nng-heuristics",
  ],
  designEngineering: {
    verdict:
      "採用率 A・破壊半径 B・非推奨週数・Sunset 条件は数式化できる。昇格と例外期限は人間判断。",
    summary: "A = migrated/total; B = legacy/total; safeSunset ⟺ legacy=0 ∧ weeks≥8 ∧ A≥1.",
    formalizableShare: 0.85,
    definitions: [
      { term: "ADOPTION_RATE", meaning: "migratedSites / totalSites。週次で計測。" },
      { term: "BLAST_RADIUS", meaning: "legacyUsages / totalSites。Sunset 前のリスク指標。" },
      { term: "DEPRECATION_WINDOW", meaning: "非推奨宣言から削除までの最低週数（例 8）。" },
    ],
    codeExample: {
      language: "typescript",
      title: "GovernanceMigrationMetrics",
      source: GOVERNANCE_TS,
    },
    boundary: {
      computable: [
        "採用率 A",
        "破壊半径 B",
        "非推奨残存 import 数",
        "Codemod カバー率 C",
        "safeToSunset ブール判定",
      ],
      tunable: ["DEPRECATION_WEEKS_MIN", "99+ ではなく採用率の丸め"],
      humanJudgment: [
        "Escape Hatch を標準へ昇格するか",
        "実験 UI の寿命",
        "Federated / Centralized の体制変更",
      ],
    },
    lanes: {
      "web-desktop": {
        notes: "AST ラチェットと Style Dictionary SSOT。",
        formula: "A = migrated/total; B = legacy/total",
      },
      "web-mobile": {
        notes: "同一 SSOT。モバイル専用フォークを別トークンにしない。",
        formula: "A = migrated/total",
      },
      ios: {
        notes: "@available deprecated と swift-syntax Codemod。",
        formula: "safeSunset(legacy, weeks, A)",
      },
      android: {
        notes: "ReplaceWith と OpenRewrite。",
        formula: "safeSunset(legacy, weeks, A)",
      },
    },
  },
} satisfies CompleteTheme;
