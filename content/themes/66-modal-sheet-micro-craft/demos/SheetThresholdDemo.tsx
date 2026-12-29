import { useState } from "react";

const SHEET_H = 196;
const DISMISS_RATIO = 0.35;
const VELOCITY_LIMIT = 500;

type Version = "before" | "after";

export default function SheetThresholdDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [distancePct, setDistancePct] = useState(20);
  const [velocity, setVelocity] = useState(300);
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState(
    "スライダーで条件を指定し「この条件で離す」を押してください。",
  );

  const ratio = version === "before" ? 0.15 : DISMISS_RATIO;
  const velLimit = version === "before" ? 900 : VELOCITY_LIMIT;

  const apply = () => {
    const dy = (distancePct / 100) * SHEET_H;
    const dismiss = dy > 0 && (dy > SHEET_H * ratio || velocity > velLimit);
    setOffset(dismiss ? SHEET_H + 24 : 0);
    setResult(
      dismiss
        ? `閉じる（${Math.round(dy)}px / ${velocity}px/s）`
        : `戻る（しきい値：距離 ${Math.round(SHEET_H * ratio)}px、速度 ${velLimit}px/s）`,
    );
  };

  return (
    <div
      className="demo"
      data-demo-id="sheet-threshold"
      data-demo-state={version}
      data-theme="66-modal-sheet-micro-craft"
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
          onClick={() => setVersion("before")}
        >
          Before（しきい値が厳しすぎ／緩すぎ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（35% OR 500px/s）
        </button>
      </div>
      <div className="sheet-mc-stage" data-inset="group">
        <p data-salience="metadata">背景：地図と一覧</p>
        <div className="sheet-mc-panel" style={{ transform: `translateY(${offset}px)` }}>
          <div className="sheet-mc-grabber" aria-hidden="true" />
          <p data-salience="primary">ハーフのボトムシート</p>
          <p data-salience="secondary">
            {version === "before" ? "距離15%のみ重視" : "距離35% または 速度500px/s"}
          </p>
        </div>
      </div>
      <div className="sheet-mc-label">
        <span data-salience="secondary">移動：高さの {distancePct}%</span>
        <input
          type="range"
          min={0}
          max={80}
          value={distancePct}
          aria-label={`移動：高さの ${distancePct}%`}
          onChange={(e) => setDistancePct(Number(e.currentTarget.value))}
        />
      </div>
      <div className="sheet-mc-label">
        <span data-salience="secondary">速度：{velocity}px/s</span>
        <input
          type="range"
          min={0}
          max={1200}
          step={20}
          value={velocity}
          aria-label={`速度：${velocity}px/s`}
          onChange={(e) => setVelocity(Number(e.currentTarget.value))}
        />
      </div>
      <div className="sheet-mc-actions">
        <button type="button" onClick={apply}>
          この条件で離す
        </button>
        <button type="button" onClick={() => setOffset(0)}>
          シートを戻す
        </button>
      </div>
      <p className="demo-note" data-salience="supporting">
        {result}
      </p>
    </div>
  );
}
