import { useState } from "react";

type Version = "before" | "after";
type LoadScene = "idle" | "loading";

const IDLE_MIN_WIDTH_AFTER = 168;

export default function ButtonLoadingStableDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [scene, setScene] = useState<LoadScene>("idle");

  return (
    <div
      className="demo"
      data-demo-id="button-loading-stable"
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
          aria-selected={version === "before"}
          onClick={() => {
            setVersion("before");
            setScene("idle");
          }}
        >
          Before（幅が動く）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => {
            setVersion("after");
            setScene("idle");
          }}
        >
          After（幅固定）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ボタン状態"
      >
        <button
          type="button"
          role="tab"
          aria-selected={scene === "idle"}
          onClick={() => setScene("idle")}
        >
          Default
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scene === "loading"}
          onClick={() => setScene("loading")}
        >
          Loading
        </button>
      </div>
      <div className="btn-load-track" data-inset="group" data-coupling="cluster">
        <div className="btn-load-ruler" aria-hidden="true" title="レイアウト基準線" />
        {version === "before" ? (
          <button
            type="button"
            className="btn-load-before"
            data-typography-exempt="before-demo"
            data-spacing-exempt="before-demo"
            aria-busy={scene === "loading"}
            disabled={scene === "loading"}
          >
            {scene === "loading" ? (
              <span className="btn-spinner" aria-hidden="true" />
            ) : (
              "変更を保存"
            )}
          </button>
        ) : (
          <button
            type="button"
            className="btn-load-after"
            data-loading={scene === "loading" ? "true" : undefined}
            style={{ minWidth: IDLE_MIN_WIDTH_AFTER }}
            aria-busy={scene === "loading"}
            disabled={scene === "loading"}
          >
            {scene === "loading" ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                <span>保存しています…</span>
              </>
            ) : (
              "変更を保存"
            )}
          </button>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        {version === "before"
          ? scene === "loading"
            ? "Before：スピナーのみになりボタンが細くなり、点線の基準に対して横幅がずれます。"
            : "Before：Loading に切り替えて幅の変化を確認してください。"
          : scene === "loading"
            ? `After：W_loading = ${IDLE_MIN_WIDTH_AFTER}px（idle 記録値）を min-width で保持。隣のレイアウトが動きません。`
            : "After：Default → Loading でも outerWidth が一定です。"}
      </p>
    </div>
  );
}
