import { useState } from "react";

const LABELS = ["新着レシピの通知", "フォロー中の更新", "キャンペーンのお知らせ"];

function CheckVisual({ on }: { on: boolean }) {
  return (
    <span className="sel-mc-box" data-on={on ? "true" : "false"} aria-hidden="true">
      {on ? "✓" : ""}
    </span>
  );
}

type Version = "before" | "after";

export default function SelectionHitAreaDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [bOn, setBOn] = useState([false, true, false]);
  const [aOn, setAOn] = useState([false, true, false]);
  const [bHit, setBHit] = useState(0);
  const [bMiss, setBMiss] = useState(0);
  const [aHit, setAHit] = useState(0);

  return (
    <div
      className="demo"
      data-demo-id="selection-hit-area"
      data-demo-state={version}
      data-theme="68-selection-controls-micro-craft"
    >
      <div className="segmented" data-layout="row" role="tablist" aria-label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After
        </button>
      </div>
      {version === "before" ? (
        <div className="sel-mc-card">
          <p data-salience="primary">Before：18px の箱だけが反応</p>
          {LABELS.map((label, i) => (
            // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: before demo counts taps on row padding outside the 18px box
            <div key={label} className="sel-mc-row-before" onClick={() => setBMiss((n) => n + 1)}>
              {/* biome-ignore lint/a11y/useSemanticElements: custom 18px box vs full-row hit target */}
              <button
                type="button"
                role="checkbox"
                aria-checked={bOn[i]}
                aria-label={label}
                onClick={(e) => {
                  e.stopPropagation();
                  setBOn((prev) => prev.map((v, k) => (k === i ? !v : v)));
                  setBHit((n) => n + 1);
                }}
              >
                <CheckVisual on={Boolean(bOn[i])} />
              </button>
              <span>{label}</span>
            </div>
          ))}
          <p data-salience="metadata">
            反応 {bHit} ／ 反応しなかった {bMiss}
          </p>
        </div>
      ) : (
        <div className="sel-mc-card">
          <p data-salience="primary">After：行全体が 44px ヒット</p>
          {LABELS.map((label, i) => (
            // biome-ignore lint/a11y/useSemanticElements: row-level checkbox hit target in after demo
            <button
              key={label}
              type="button"
              role="checkbox"
              aria-checked={aOn[i]}
              className="sel-mc-row-after"
              onClick={() => {
                setAOn((prev) => prev.map((v, k) => (k === i ? !v : v)));
                setAHit((n) => n + 1);
              }}
            >
              <CheckVisual on={Boolean(aOn[i])} />
              <span>{label}</span>
            </button>
          ))}
          <p data-salience="metadata">反応 {aHit} ／ 反応しなかった 0</p>
        </div>
      )}
    </div>
  );
}
