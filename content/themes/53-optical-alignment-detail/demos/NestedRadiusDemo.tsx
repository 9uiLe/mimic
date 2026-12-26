import { useState } from "react";

type NestMode = "before" | "after";

const OUTER_OPTIONS = [16, 24, 32] as const;
const PAD_OPTIONS = [8, 16, 24] as const;

export default function NestedRadiusDemo() {
  const [nestMode, setNestMode] = useState<NestMode>("before");
  const [outerIndex, setOuterIndex] = useState(1);
  const [padIndex, setPadIndex] = useState(1);

  const outerRadius = OUTER_OPTIONS[outerIndex] ?? 24;
  const padding = PAD_OPTIONS[padIndex] ?? 16;
  const innerRadius = nestMode === "after" ? Math.max(0, outerRadius - padding) : outerRadius;

  return (
    <div
      className="demo nested-radius-demo"
      data-demo-id="nested-radius"
      data-demo-state={nestMode}
      data-theme="53-optical-alignment-detail"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="入れ子角丸の比較"
      >
        <button
          type="button"
          role="tab"
          aria-selected={nestMode === "before"}
          onClick={() => setNestMode("before")}
        >
          Before（内外同じ角丸）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={nestMode === "after"}
          onClick={() => setNestMode("after")}
        >
          After（R_in = R_out − padding）
        </button>
      </div>
      <div className="nested-radius-stage" data-inset="group" data-coupling="cluster">
        <div className="nested-radius-controls" data-layout="stack" data-coupling="pair">
          <fieldset className="nested-radius-field">
            <legend data-salience="metadata">外側の角丸 R_out（{outerRadius}px）</legend>
            <div className="nested-radius-stepper" data-layout="row" data-coupling="pair">
              <button
                type="button"
                className="nested-radius-step"
                aria-label="外側の角丸を小さくする"
                disabled={outerIndex === 0}
                onClick={() => setOuterIndex((i) => Math.max(0, i - 1))}
              >
                −
              </button>
              <button
                type="button"
                className="nested-radius-step"
                aria-label="外側の角丸を大きくする"
                disabled={outerIndex === OUTER_OPTIONS.length - 1}
                onClick={() => setOuterIndex((i) => Math.min(OUTER_OPTIONS.length - 1, i + 1))}
              >
                ＋
              </button>
            </div>
          </fieldset>
          <fieldset className="nested-radius-field">
            <legend data-salience="metadata">内側余白 padding（{padding}px）</legend>
            <div className="nested-radius-stepper" data-layout="row" data-coupling="pair">
              <button
                type="button"
                className="nested-radius-step"
                aria-label="余白を狭くする"
                disabled={padIndex === 0}
                onClick={() => setPadIndex((i) => Math.max(0, i - 1))}
              >
                −
              </button>
              <button
                type="button"
                className="nested-radius-step"
                aria-label="余白を広くする"
                disabled={padIndex === PAD_OPTIONS.length - 1}
                onClick={() => setPadIndex((i) => Math.min(PAD_OPTIONS.length - 1, i + 1))}
              >
                ＋
              </button>
            </div>
          </fieldset>
        </div>
        <div
          className="nested-radius-outer"
          data-outer={String(outerRadius)}
          data-pad={String(padding)}
          data-nest={nestMode}
        >
          <div className="nested-radius-inner">
            <p data-salience="primary">内側の要素（R_in = {innerRadius}px）</p>
            <p data-salience="secondary">
              {nestMode === "after"
                ? "角の曲がり始めが同心円になり、四隅の余白幅が均一に保たれます。"
                : "内外の半径が同じため、四隅だけ余白が太く膨らんで不自然に見えます。"}
            </p>
          </div>
        </div>
      </div>
      <p className="demo-note" data-salience="supporting">
        同心角丸の式 R_inner = max(0, R_outer − padding) を、スケール上の余白（8 / 16 /
        24px）で試せます。
      </p>
    </div>
  );
}
