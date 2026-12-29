import { useState } from "react";

type DemoMode = "before" | "after";

const DEPRECATION_WEEKS_MIN = 8;

export default function GovernanceMigrationDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const isAfter = mode === "after";

  return (
    <div
      className="demo"
      data-demo-id="governance-migration"
      data-demo-state={mode}
      data-theme="58-design-system-governance"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ガバナンス設計の比較"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（破壊的変更・フォーク乱立）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（Deprecation→Codemod→Sunset）
        </button>
      </div>
      {isAfter ? <AfterGovernancePanel /> : <BeforeGovernancePanel />}
      <p className="demo-note" data-salience="supporting">
        {isAfter
          ? "After は非推奨期間・移行率・残存参照を数式で見てから Sunset します。"
          : "Before は予告なき API 変更とシャドーフォークで、トークン更新が届きません。"}
      </p>
    </div>
  );
}

function BeforeGovernancePanel() {
  return (
    <div
      className="gov-stage"
      data-demo-panel="before"
      data-coupling="cluster"
      data-inset="cluster"
      data-spacing-exempt="before-demo"
    >
      <p className="gov-danger" data-salience="primary">
        Before：予告なき破壊的変更とシャドーフォークの乱立
      </p>
      <ul className="plain-list" data-coupling="atom">
        <li className="gov-card" data-inset="group">
          <span data-salience="primary">PrimaryButton.swift</span>
          <span className="muted" data-salience="supporting">
            DS 側が予告なく引数名を変更 → 14 画面でビルドエラー
          </span>
        </li>
        <li className="gov-card" data-inset="group">
          <span data-salience="primary">PrimaryButtonV2_Copy.swift</span>
          <span className="muted" data-salience="supporting">
            機能チームが待ちきれず勝手にコピペ（シャドーフォーク）
          </span>
        </li>
        <li className="gov-card" data-inset="group">
          <span data-salience="primary">CustomPinkButton.swift</span>
          <span className="muted" data-salience="supporting">
            例外ルールがなく、独自色のハードコードが量産される
          </span>
        </li>
      </ul>
    </div>
  );
}

const AFTER_STEPS = [
  {
    id: "deprecate",
    badge: "Step 1: Deprecate",
    title: "@deprecated 付与＋旧 API を互換維持",
    detail:
      "古い PrimaryButton(color:) は即削除せず、警告ログと移行ガイドリンクを出して一定期間並行稼働させる。",
    adoptedPercent: 25,
    codemodCoverage: 0,
    weeksElapsed: 2,
    legacyUsages: 120,
  },
  {
    id: "codemod",
    badge: "Step 2: Codemod",
    title: "自動変換スクリプトで 85% を一括移行",
    detail:
      "人手の置換に頼らず、AST codemod で単純な呼び出し箇所を自動 PR 化。各チームの移行負担を最小化する。",
    adoptedPercent: 85,
    codemodCoverage: 0.85,
    weeksElapsed: 6,
    legacyUsages: 18,
  },
  {
    id: "sunset",
    badge: "Step 3: Sunset",
    title: "残存利用 0 件を計測して安全に廃止",
    detail:
      "CI の利用カウントが 0 になってから旧コンポーネントを削除。本番破壊や機能チームの反発を防ぐ。",
    adoptedPercent: 100,
    codemodCoverage: 0.95,
    weeksElapsed: 10,
    legacyUsages: 0,
  },
] as const;

function AfterGovernancePanel() {
  const [stepIndex, setStepIndex] = useState(0);
  const step = AFTER_STEPS[stepIndex] ?? AFTER_STEPS[0];

  const totalSites = 140;
  const migratedSites = Math.round((step.adoptedPercent / 100) * totalSites);
  const adoptionRate = migratedSites / totalSites;
  const blastRadius = step.legacyUsages / totalSites;
  const safeToSunset =
    step.legacyUsages === 0 && step.weeksElapsed >= DEPRECATION_WEEKS_MIN && adoptionRate >= 1;

  return (
    <div className="gov-stage" data-demo-panel="after" data-coupling="cluster" data-inset="cluster">
      <p className="gov-success" data-salience="primary">
        After：段階的廃止と移行率の可視化
      </p>

      <div
        className="gov-steps"
        role="tablist"
        aria-label="移行ステップ"
        data-layout="row"
        data-coupling="pair"
        style={{ flexWrap: "wrap" }}
      >
        {AFTER_STEPS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={stepIndex === index}
            className={stepIndex === index ? "gov-step-active" : "gov-step"}
            onClick={() => setStepIndex(index)}
          >
            {item.badge}
          </button>
        ))}
      </div>

      <div className="gov-card" data-coupling="group" data-inset="group">
        <p data-salience="primary">{step.title}</p>
        <p className="muted" data-salience="secondary">
          {step.detail}
        </p>
        <div data-coupling="atom">
          <p data-salience="metadata">新コンポーネント移行率：{step.adoptedPercent}%</p>
          <div className="gov-meter" aria-hidden="true">
            <div className="gov-meter-fill" style={{ width: `${step.adoptedPercent}%` }} />
          </div>
        </div>
      </div>

      <MigrationMetricsPanel
        totalSites={totalSites}
        adoptionRate={adoptionRate}
        blastRadius={blastRadius}
        weeksElapsed={step.weeksElapsed}
        codemodCoverage={step.codemodCoverage}
        legacyUsages={step.legacyUsages}
        safeToSunset={safeToSunset}
      />
    </div>
  );
}

function MigrationMetricsPanel({
  totalSites,
  adoptionRate,
  blastRadius,
  weeksElapsed,
  codemodCoverage,
  legacyUsages,
  safeToSunset,
}: {
  totalSites: number;
  adoptionRate: number;
  blastRadius: number;
  weeksElapsed: number;
  codemodCoverage: number;
  legacyUsages: number;
  safeToSunset: boolean;
}) {
  return (
    <div className="gov-metrics" data-coupling="group" data-inset="group">
      <p data-salience="primary">移行シミュレータ（設計式）</p>
      <dl className="gov-dl">
        <dt data-salience="metadata">採用率 A</dt>
        <dd data-salience="secondary">
          {(adoptionRate * 100).toFixed(1)}% = migratedSites / {totalSites}
        </dd>
        <dt data-salience="metadata">破壊半径 B</dt>
        <dd data-salience="secondary">
          {(blastRadius * 100).toFixed(1)}% ≈ {legacyUsages} / {totalSites}（残存参照の割合）
        </dd>
        <dt data-salience="metadata">非推奨ウィンドウ</dt>
        <dd data-salience="secondary">
          {weeksElapsed} 週経過（最低 {DEPRECATION_WEEKS_MIN} 週）
        </dd>
        <dt data-salience="metadata">Codemod カバー率 C</dt>
        <dd data-salience="secondary">{(codemodCoverage * 100).toFixed(0)}%</dd>
        <dt data-salience="metadata">Sunset 安全判定</dt>
        <dd data-salience="secondary">
          legacyUsages = {legacyUsages} かつ週数充足 → {safeToSunset ? "削除可" : "まだ待つ"}
        </dd>
      </dl>
    </div>
  );
}
