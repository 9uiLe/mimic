import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";

export default function GovernanceMigrationDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const isAfter = mode === "after";

  return (
    <Layout.DemoRoot
      data-crap-exempt="preview-demo"
      data-spacing-exempt="preview-demo"
      demoId="governance-migration"
      state={mode}
      theme="58-design-system-governance"
    >
      <Content.Segmented
        label="ガバナンス設計の比較"
        value={mode}
        options={[
          { value: "before", label: "Before（破壊的変更・フォーク乱立）" },
          { value: "after", label: "After（Deprecation→Codemod→Sunset）" },
        ]}
        onChange={setMode}
      />
      {isAfter ? <AfterGovernancePanel /> : <BeforeGovernancePanel />}
      <Content.Caption salience="supporting">
        {isAfter
          ? "After は非推奨期間・移行率・残存参照を数式で見てから Sunset します。"
          : "Before は予告なき API 変更とシャドーフォークで、トークン更新が届きません。"}
      </Content.Caption>

      <Content.Caption salience="supporting">
        Before と After を切り替え、After では Step 1〜3
        を押して段階的廃止の流れを確認してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}

function BeforeGovernancePanel() {
  return (
    <Surface.Preview
      gap="cluster"
      panel="before"
      hook="gov-stage"
      data-spacing-exempt="before-demo"
    >
      <p className="gov-danger" data-salience="primary">
        Before：予告なき破壊的変更とシャドーフォークの乱立
      </p>
      <Layout.Stack as="ul" gap="atom" hook="plain-list">
        <Inset.Pad as="li" inset="group" gap="atom" hook="gov-card">
          <span data-salience="primary">PrimaryButton.swift</span>
          <span className="muted" data-salience="supporting">
            DS 側が予告なく引数名を変更 → 14 画面でビルドエラー
          </span>
        </Inset.Pad>
        <Inset.Pad as="li" inset="group" gap="atom" hook="gov-card">
          <span data-salience="primary">PrimaryButtonV2_Copy.swift</span>
          <span className="muted" data-salience="supporting">
            機能チームが待ちきれず勝手にコピペ（シャドーフォーク）
          </span>
        </Inset.Pad>
        <Inset.Pad as="li" inset="group" gap="atom" hook="gov-card">
          <span data-salience="primary">CustomPinkButton.swift</span>
          <span className="muted" data-salience="supporting">
            例外ルールがなく、独自色のハードコードが量産される
          </span>
        </Inset.Pad>
      </Layout.Stack>
    </Surface.Preview>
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
    <Surface.Preview gap="cluster" panel="after" hook="gov-stage">
      <p className="gov-success" data-salience="primary">
        After：段階的廃止と移行率の可視化
      </p>

      <Layout.Row
        gap="pair"
        hook="gov-steps"
        role="tablist"
        aria-label="移行ステップ"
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
      </Layout.Row>

      <Inset.Pad inset="group" gap="group" hook="gov-card">
        <p data-salience="primary">{step.title}</p>
        <p className="muted" data-salience="secondary">
          {step.detail}
        </p>
        <Layout.Stack gap="atom">
          <p data-salience="metadata">新コンポーネント移行率：{step.adoptedPercent}%</p>
          <div className="gov-meter" aria-hidden="true">
            <div className="gov-meter-fill" style={{ width: `${step.adoptedPercent}%` }} />
          </div>
        </Layout.Stack>
      </Inset.Pad>
    </Surface.Preview>
  );
}
