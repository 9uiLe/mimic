import { useState } from "react";

type Version = "before" | "after";

export default function CardCraftLabDemo() {
  const [version, setVersion] = useState<Version>("after");
  const before = version === "before";

  return (
    <div
      className="demo"
      data-demo-id="card-craft-lab"
      data-demo-state={version}
      data-theme="64-card-micro-craft"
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
          onClick={() => setVersion("before")}
        >
          Before（同半径・単一影）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（同心・多層・lift）
        </button>
      </div>
      <div className="card-mc-stage" data-inset="group" data-coupling="cluster">
        {before ? (
          <article
            className="card-mc-before"
            data-spacing-exempt="before-demo"
            data-typography-exempt="before-demo"
          >
            <div className="card-mc-before-media" aria-hidden="true" />
            <p data-salience="primary">夏野菜の置き土産セット</p>
            <p data-salience="secondary">
              角丸 16px のまま内側メディアも 16px — 四隅が膨らんで見えます。
            </p>
          </article>
        ) : (
          <article className="card-mc-after">
            <div className="card-mc-after-media" aria-hidden="true" />
            <p data-salience="primary">夏野菜の置き土産セット</p>
            <p data-salience="secondary">
              R_inner = R_outer − padding、3 層の薄い影。ポインタデバイスではホバーで 2px lift。
            </p>
          </article>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：濃い単一 box-shadow と内外同じ角丸。"
          : "After：CSS 変数で同心角丸、hover（fine pointer）で translateY(-2px)。reduced motion では global が duration を 0 にします。"}
      </p>
    </div>
  );
}
