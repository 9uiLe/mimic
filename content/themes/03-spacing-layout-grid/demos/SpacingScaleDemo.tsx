import { useState } from "react";

type DemoMode = "before" | "after";

const STEPS = [
  { name: "xs", px: 4, use: "ラベルと入力（同じグループ内）" },
  { name: "sm", px: 8, use: "関連する2要素の間" },
  { name: "md", px: 16, use: "グループの内側・カード padding" },
  { name: "lg", px: 24, use: "グループとグループの間" },
  { name: "xl", px: 32, use: "セクション間" },
];

export default function SpacingScaleDemo() {
  const [mode, setMode] = useState<DemoMode>("after");

  return (
    <div className="demo" data-demo-id="spacing-scale" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="スペーシングスケールの表示切替"
      >
        <button type="button" role="tab" aria-selected={mode === "before"} onClick={() => setMode("before")}>
          Before（値が乱立）
        </button>
        <button type="button" role="tab" aria-selected={mode === "after"} onClick={() => setMode("after")}>
          After（5段階に整理）
        </button>
      </div>
      <div data-axis="twin-comparison" data-coupling="pair">
        <ScalePanel panel="before" />
        <ScalePanel panel="after" />
      </div>
      <p className="demo-note" data-salience="supporting">
        段階を5つ前後に絞ると、余白を選ぶ判断が「どの関係か」だけになります。隣り合う値の差が見分けられないと、スケールを作った意味が薄れます。
      </p>
    </div>
  );
}

function ScalePanel({ panel }: { panel: DemoMode }) {
  const before = panel === "before";
  const messy = before
    ? [
        { name: "?", px: 13, use: "なんとなく" },
        { name: "?", px: 15, use: "デザイン案" },
        { name: "?", px: 18, use: "実装の微調整" },
        { name: "?", px: 11, use: "別画面から流用" },
        { name: "?", px: 17, use: "PR で追加" },
      ]
    : STEPS;

  return (
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      <table>
        <thead>
          <tr>
            <th scope="col">段階</th>
            <th scope="col">px</th>
            <th scope="col">主な用途</th>
            <th scope="col">目安</th>
          </tr>
        </thead>
        <tbody>
          {messy.map((step) => (
            <tr key={`${panel}-${step.px}`}>
              <td data-salience="secondary">{step.name}</td>
              <td data-salience="primary">{step.px}</td>
              <td data-salience="secondary">{step.use}</td>
              <td>
                <span
                  className="swatch"
                  style={{
                    width: `${Math.min(step.px * 2, 64)}px`,
                    height: "0.75rem",
                    background: before ? "var(--color-line-strong)" : "var(--color-accent)",
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}