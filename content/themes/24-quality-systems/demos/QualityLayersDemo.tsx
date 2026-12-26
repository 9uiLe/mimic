import { useState } from "react";

type DemoMode = "before" | "after";

const LAYERS = [
  { id: "tokens", label: "L1 トークン", leak: "直書き色・謎余白" },
  { id: "lint", label: "L2 Lint/A11y", leak: "コントラスト・ラベル欠落" },
  { id: "vrt", label: "L3 視覚回帰", leak: "Dark/XL で崩壊" },
  { id: "critique", label: "L4 批評", leak: "AIスロップ・目的ズレ" },
  { id: "telemetry", label: "L5 計測", leak: "離脱・レイジタップ悪化" },
] as const;

export default function QualityLayersDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    tokens: true,
    lint: true,
    vrt: true,
    critique: true,
    telemetry: true,
  });
  const humanOnly = mode === "before";

  const leaks = humanOnly
    ? LAYERS.map((l) => l.leak)
    : LAYERS.filter((l) => !enabled[l.id]).map((l) => l.leak);

  return (
    <div className="demo" data-demo-id="quality-layers" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="品質システムの切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={humanOnly}
          onClick={() => setMode("before")}
        >
          Before（属人目視のみ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!humanOnly}
          onClick={() => setMode("after")}
        >
          After（5層防御）
        </button>
      </div>
      {!humanOnly ? (
        <fieldset className="demo-vars" data-coupling="pair" data-inset="group">
          <legend>レイヤーのオン・オフ</legend>
          <div data-layout="row" data-coupling="atom">
            {LAYERS.map((layer) => (
              <label key={layer.id} className="toggle">
                <input
                  type="checkbox"
                  checked={enabled[layer.id]}
                  onChange={(e) => setEnabled((s) => ({ ...s, [layer.id]: e.target.checked }))}
                />
                {layer.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div
        className="a11y-panel"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={humanOnly ? "before-demo" : undefined}
      >
        <p className="demo-kicker">本番へ流出する欠陥</p>
        {leaks.length ? (
          <ul>
            {leaks.map((leak) => (
              <li key={leak} className="text-danger">
                {leak}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-success">機械層で崩壊を弾き、人間は目的整合と批評に集中できます。</p>
        )}
      </div>
    </div>
  );
}
