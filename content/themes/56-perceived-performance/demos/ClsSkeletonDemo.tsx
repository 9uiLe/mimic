import { useState } from "react";

type DemoMode = "before" | "after";

export default function ClsSkeletonDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [loaded, setLoaded] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [ctaNote, setCtaNote] = useState("下のボタン位置が読み込みで動かないか確認してください");
  const isAfter = mode === "after";

  const reload = () => {
    setLoaded(false);
    setReloadCount((count) => count + 1);
  };
  const showContent = () => setLoaded(true);

  return (
    <div className="demo" data-demo-id="cls-skeleton" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="CLS とスケルトンの比較"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setLoaded(false);
          }}
        >
          Before（CLS発生）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setLoaded(false);
          }}
        >
          After（高さ予約）
        </button>
      </div>

      <div
        className="perf-stage"
        data-coupling="cluster"
        data-inset="group"
        data-reload-count={String(reloadCount)}
      >
        <div data-layout="row" data-coupling="pair">
          <p data-salience="metadata">
            {isAfter
              ? "実形状と同じ 72px のスケルトンで CLS = 0"
              : "高さ未確保 — 読み込み後にボタンが下へズレる"}
          </p>
          <button type="button" className="perf-mini-btn" onClick={reload}>
            再読み込み
          </button>
        </div>

        <div className="perf-banner-shell" data-coupling="group">
          {loaded ? (
            <div className="perf-banner perf-banner--loaded">バナー画像（高さ 72px）</div>
          ) : isAfter ? (
            <div className="perf-banner perf-banner--skeleton" aria-hidden="true">
              スケルトン（72px を事前確保）
            </div>
          ) : null}

          <button
            type="button"
            className="perf-primary-cta"
            onClick={() => setCtaNote("タップ成功 — ボタン位置はそのまま")}
          >
            今すぐタップしたいボタン
          </button>
        </div>

        <p data-salience="metadata">{ctaNote}</p>

        {!loaded && (
          <button type="button" className="perf-step-btn" onClick={showContent}>
            読み込み完了を再現
          </button>
        )}
      </div>

      <p className="demo-note" data-salience="supporting">
        Before はバナー挿入で下のボタンが跳ねます。After はスケルトンで impact fraction
        をゼロに近づけます。非同期は「読み込み完了」ボタンで再現しています。
      </p>
    </div>
  );
}
