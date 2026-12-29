import { useState } from "react";

type Version = "before" | "after";

export default function ButtonHitSlopDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [showOverlay, setShowOverlay] = useState(true);
  const [tapLog, setTapLog] = useState("");

  const before = version === "before";

  const registerTap = () => {
    setTapLog(
      before
        ? "タップ登録（見た目 28px 高 — 端は押し損ねやすい）"
        : "タップ登録（視覚はコンパクトだが min 44×44 を満たす）",
    );
  };

  return (
    <div
      className="demo"
      data-demo-id="button-hit-slop"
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
            setTapLog("");
          }}
        >
          Before（見た目＝ヒット）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setTapLog("");
          }}
        >
          After（ヒットスロップ）
        </button>
      </div>
      <div data-layout="row" data-coupling="pair">
        <button type="button" onClick={() => setShowOverlay((v) => !v)}>
          {showOverlay ? "ヒット領域オーバーレイを隠す" : "ヒット領域を表示"}
        </button>
      </div>
      <div className="btn-craft-stage" data-inset="group" data-coupling="cluster">
        {before ? (
          <button
            type="button"
            className="btn-hit-visual"
            data-typography-exempt="before-demo"
            data-spacing-exempt="before-demo"
            onClick={registerTap}
          >
            続ける
          </button>
        ) : (
          <span className="btn-hit-overlay-wrap">
            {showOverlay ? <span className="btn-hit-overlay" aria-hidden="true" /> : null}
            <button type="button" className="btn-hit-slop" onClick={registerTap}>
              続ける
            </button>
          </span>
        )}
      </div>
      {tapLog ? (
        <p className="demo-note" data-salience="supporting">
          {tapLog}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：高さ 28px 付近のみが反応域。WCAG の 44px 目安を下回ります。"
          : "After：破線が拡張ヒット（padding + min 44）。視覚的には小さく見えてもタップは安定します。"}
      </p>
    </div>
  );
}
