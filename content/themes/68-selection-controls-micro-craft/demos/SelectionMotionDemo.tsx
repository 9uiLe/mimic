import { useState } from "react";

const SEG = ["すべて", "保存済み", "下書き"];

type Version = "before" | "after";

export default function SelectionMotionDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [bOn, setBOn] = useState(false);
  const [aOn, setAOn] = useState(true);
  const [pressed, setPressed] = useState(false);
  const [bSeg, setBSeg] = useState(0);
  const [aSeg, setASeg] = useState(0);
  const thumbIdle = 26;
  const thumbPressed = Math.round(thumbIdle * 1.22 * 10) / 10;
  const aThumb = pressed ? thumbPressed : thumbIdle;
  const aLeft = aOn ? 52 - 3 - aThumb : 3;

  return (
    <div
      className="demo"
      data-demo-id="selection-motion"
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
          <p data-salience="primary">Before：瞬時切替・背景点灯</p>
          <div className="sel-mc-switch-row">
            <span id="sel-mc-airplane-before">機内モード</span>
            <button
              type="button"
              role="switch"
              aria-checked={bOn}
              aria-labelledby="sel-mc-airplane-before"
              onClick={() => setBOn((v) => !v)}
              className="sel-mc-track"
            >
              <span
                className="sel-mc-thumb"
                style={{ left: bOn ? "23px" : "3px", width: thumbIdle }}
              />
            </button>
          </div>
          <div className="sel-mc-seg-before">
            {SEG.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={bSeg === i}
                onClick={() => setBSeg(i)}
                data-active={bSeg === i ? "true" : "false"}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="sel-mc-card">
          <p data-salience="primary">After：押下伸長・スライディングピル</p>
          <div className="sel-mc-switch-row">
            <span id="sel-mc-airplane-after">機内モード</span>
            <button
              type="button"
              role="switch"
              aria-checked={aOn}
              aria-labelledby="sel-mc-airplane-after"
              className="sel-mc-track sel-mc-track-crafted"
              onPointerDown={() => setPressed(true)}
              onPointerUp={() => setPressed(false)}
              onPointerLeave={() => setPressed(false)}
              onClick={() => setAOn((v) => !v)}
            >
              <span
                className="sel-mc-thumb sel-mc-thumb-crafted"
                style={{ left: `${aLeft}px`, width: aThumb }}
              />
            </button>
          </div>
          <div className="sel-mc-seg-after">
            <span
              className="sel-mc-pill"
              style={{ transform: `translateX(${aSeg * 100}%)` }}
              aria-hidden="true"
            />
            {SEG.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={aSeg === i}
                data-salience={aSeg === i ? "primary" : "secondary"}
                onClick={() => setASeg(i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
