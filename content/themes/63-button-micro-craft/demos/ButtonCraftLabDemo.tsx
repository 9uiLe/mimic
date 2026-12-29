import { useState } from "react";

type Version = "before" | "after";
type DestructivePhase = "idle" | "armed" | "confirm";

export default function ButtonCraftLabDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [pressed, setPressed] = useState(false);
  const [destructPhase, setDestructPhase] = useState<DestructivePhase>("idle");
  const [log, setLog] = useState("");

  const before = version === "before";

  const handlePrimary = () => {
    setLog(
      before
        ? "平板なボタンを押しました（押下フィードバック弱）。"
        : "保存しました。押下スケールと表面ハイライトを確認。",
    );
  };

  const handleDestruct = () => {
    if (before) {
      setLog("Before：削除が一発で実行されました（危険）。");
      return;
    }
    if (destructPhase === "idle") {
      setDestructPhase("armed");
      setLog("1段階目：削除準備。「完全に削除」で確定。");
      return;
    }
    if (destructPhase === "armed") {
      setDestructPhase("confirm");
      setLog("2段階目：削除を実行しました。");
      setDestructPhase("idle");
    }
  };

  return (
    <div
      className="demo"
      data-demo-id="button-craft-lab"
      data-demo-state={version}
      data-theme="63-button-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setVersion("before");
            setDestructPhase("idle");
            setLog("");
          }}
        >
          Before（平板）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setDestructPhase("idle");
            setLog("");
          }}
        >
          After（クラフト）
        </button>
      </div>
      <div className="btn-craft-stage" data-inset="group" data-coupling="cluster">
        <span className="btn-craft-tag" data-salience="metadata">
          {before ? "光学・表面なし" : "padX≈1.75×padY · 表面ハイライト · :focus-visible 二重"}
        </span>
        {before ? (
          <button
            type="button"
            className="btn-craft-before"
            data-typography-exempt="before-demo"
            data-spacing-exempt="before-demo"
            onClick={handlePrimary}
          >
            変更を保存
          </button>
        ) : (
          <button
            type="button"
            className="btn-craft-after"
            data-pressed={pressed ? "true" : undefined}
            onPointerDown={() => setPressed(true)}
            onPointerUp={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)}
            onClick={handlePrimary}
          >
            変更を保存
          </button>
        )}
        <p data-salience="secondary">破壊的操作</p>
        {before ? (
          <button
            type="button"
            className="btn-destruct-before"
            data-typography-exempt="before-demo"
            data-spacing-exempt="before-demo"
            onClick={handleDestruct}
          >
            削除
          </button>
        ) : destructPhase === "armed" ? (
          <button type="button" className="btn-destruct-confirm" onClick={handleDestruct}>
            完全に削除
          </button>
        ) : (
          <button type="button" className="btn-destruct-armed" onClick={handleDestruct}>
            削除
          </button>
        )}
      </div>
      {log ? (
        <p className="demo-note" data-salience="supporting">
          {log}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：均一な塗り・小さな高さ・削除が一発。Tab でフォーカスしても目立たない。"
          : "After：光学余白とハイライト、押下 scale（motion 設定時）、二重 focus-visible、削除は armed→confirm。"}
      </p>
    </div>
  );
}
