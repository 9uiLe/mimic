import { useState } from "react";

type Version = "before" | "after";

export default function CardStretchedLinkDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [log, setLog] = useState("");
  const before = version === "before";

  return (
    <div
      className="demo"
      data-demo-id="card-stretched-link"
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
          onClick={() => {
            setVersion("before");
            setLog("");
          }}
        >
          Before（入れ子ボタン）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setLog("");
          }}
        >
          After（Stretched Link）
        </button>
      </div>
      <div className="card-mc-stage" data-inset="group" data-coupling="cluster">
        {before ? (
          <article
            className="card-mc-before"
            data-inset="group"
            data-spacing-exempt="before-demo"
            data-typography-exempt="before-demo"
          >
            <span className="badge card-mc-badge">新着</span>
            <p data-salience="primary">木挽きプランター</p>
            <button
              type="button"
              className="card-mc-nested-btn"
              onClick={() => setLog("小さな「詳細」ボタンだけが反応 — カード余白は押せません。")}
            >
              詳細
            </button>
          </article>
        ) : (
          <button
            type="button"
            className="card-mc-stretched"
            onClick={() => setLog("カード全面がリンク相当。バッジは z-index で上に残ります。")}
          >
            <span className="badge card-mc-badge">新着</span>
            <p data-salience="primary">木挽きプランター</p>
            <p data-salience="secondary">::after で全面ヒット、Tab で外周フォーカス。</p>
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
          ? "Before：nested-interactive — タップ対象が二重になりフォーカス順も複雑。"
          : "After：主操作はリンク一枚。副次要素は pointer-events を奪わない z-index 配置。"}
      </p>
    </div>
  );
}
