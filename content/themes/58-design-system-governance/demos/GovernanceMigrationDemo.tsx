import { useState } from "react";

type DemoMode = "before" | "after";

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

      <p className="demo-note" data-salience="supporting">
        Before と After を切り替え、After では Step 1〜3
        を押して段階的廃止の流れを確認してください。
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
  },
  {
    id: "codemod",
    badge: "Step 2: Codemod",
    title: "自動変換スクリプトで 85% を一括移行",
    detail:
      "人手の置換に頼らず、AST codemod で単純な呼び出し箇所を自動 PR 化。各チームの移行負担を最小化する。",
    adoptedPercent: 85,
  },
  {
    id: "sunset",
    badge: "Step 3: Sunset",
    title: "残存利用 0 件を計測して安全に廃止",
    detail:
      "CI の利用カウントが 0 になってから旧コンポーネントを削除。本番破壊や機能チームの反発を防ぐ。",
    adoptedPercent: 100,
  },
] as const;

function AfterGovernancePanel() {
  const [stepIndex, setStepIndex] = useState(0);
  const step = AFTER_STEPS[stepIndex] ?? AFTER_STEPS[0];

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
    </div>
  );
}
