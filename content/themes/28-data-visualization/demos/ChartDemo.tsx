import { type ComponentProps, useState } from "react";

type DemoMode = "before" | "after";
type VizCase = "axis" | "pie";

const RETENTION_DATA = [
  { label: "旧版 v1", value: 94.0 },
  { label: "旧版 v2", value: 94.8 },
  { label: "現行 v3", value: 96.2 },
];

const SHARE_DATA_FULL = [
  { label: "検索", value: 34 },
  { label: "ホーム", value: 27 },
  { label: "通知", value: 18 },
  { label: "共有リンク", value: 7 },
  { label: "ウィジェット", value: 6 },
  { label: "メール", value: 5 },
  { label: "その他", value: 3 },
];

const SHARE_DATA_GROUPED = [
  { label: "検索（主導線）", value: 34, emphasized: true },
  { label: "ホーム", value: 27, emphasized: false },
  { label: "通知", value: 18, emphasized: false },
  { label: "その他（4経路）", value: 21, emphasized: false },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function pieSlicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export default function ChartDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [vizCase, setVizCase] = useState<VizCase>("axis");
  const isBefore = mode === "before";

  const pieSlices = (() => {
    let acc = 0;
    const palette = [
      "var(--color-accent)",
      "var(--color-ink-secondary)",
      "var(--color-ink-tertiary)",
      "var(--color-line)",
      "var(--color-bg-subtle)",
      "var(--color-accent-soft)",
      "var(--color-line)",
    ];
    return SHARE_DATA_FULL.map((item, idx) => {
      const start = (acc / 100) * 360;
      acc += item.value;
      const end = (acc / 100) * 360;
      return {
        ...item,
        path: pieSlicePath(76, 76, 64, start, end),
        color: palette[idx % palette.length],
      };
    });
  })();

  return (
    <div className="demo" data-demo-id="chart-viz" data-demo-state={mode} data-coupling="cluster">
      <form data-coupling="group" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="demo-vars" data-coupling="pair" data-inset="pair">
          <legend data-salience="supporting">チャートの比較ケース</legend>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="atom"
            role="tablist"
            aria-label="グラフの種類"
          >
            <button
              type="button"
              role="tab"
              aria-selected={vizCase === "axis"}
              onClick={() => setVizCase("axis")}
            >
              棒グラフのY軸
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={vizCase === "pie"}
              onClick={() => setVizCase("pie")}
            >
              円グラフ vs 棒
            </button>
          </div>
        </fieldset>
        <div
          className="segmented"
          data-layout="row"
          data-coupling="pair"
          role="tablist"
          aria-label="データ可視化の Before / After"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "before"}
            onClick={() => setMode("before")}
          >
            Before: 誤解・煩雑
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "after"}
            onClick={() => setMode("after")}
          >
            After: 誠実・明快
          </button>
        </div>
      </form>

      <div
        className="chart-preview"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={isBefore ? "before-demo" : undefined}
        data-typography-exempt={isBefore ? "before-demo" : undefined}
        data-crap-exempt={isBefore ? "before-demo" : undefined}
      >
        <p data-salience="primary">
          {vizCase === "axis"
            ? isBefore
              ? "Before：Y軸を 93% で切り取った棒グラフ（差が誇張される）"
              : "After：0% 起点＋注目項目だけ強調した棒グラフ"
            : isBefore
              ? "Before：7カテゴリを詰め込んだ円グラフ（角度比較が困難）"
              : "After：上位3項目＋その他に集約した水平棒グラフ"}
        </p>

        {vizCase === "axis" ? (
          <ChartPanel data-coupling="pair" data-inset="pair">
            <div
              className="chart-axis"
              role="img"
              aria-label="バージョン別クラッシュフリー率の比較"
            >
              <div className="chart-axis-scale" data-salience="metadata">
                <span>100%</span>
                <span className={isBefore ? "text-danger" : undefined}>
                  {isBefore ? "93%" : "0%"}
                </span>
              </div>
              <div className="chart-axis-bars" data-layout="row" data-coupling="atom">
                {RETENTION_DATA.map((d, idx) => {
                  const minVal = isBefore ? 93 : 0;
                  const ratio = Math.max(0, (d.value - minVal) / (100 - minVal));
                  const fill = !isBefore
                    ? idx === 2
                      ? "var(--color-accent)"
                      : "var(--color-ink-tertiary)"
                    : idx === 0
                      ? "var(--color-accent)"
                      : idx === 1
                        ? "var(--color-accent-soft)"
                        : "var(--color-ink-secondary)";
                  return (
                    <div className="chart-axis-col" key={d.label}>
                      <span data-salience="primary">{d.value.toFixed(1)}%</span>
                      <ChartBar className="chart-axis-bar" aria-hidden="true">
                        <ChartFill
                          style={{
                            height: `${Math.round(ratio * 100)}%`,
                            backgroundColor: fill,
                            width: "100%",
                            alignSelf: "flex-end",
                          }}
                        />
                      </ChartBar>
                      <span data-salience="secondary">{d.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="demo-note" data-salience="supporting">
              {isBefore
                ? "同じ 94.0% → 96.2%（+2.2pt）なのに、v3 が v1 の約 3 倍に見えて意思決定を誤らせる。"
                : "0% 起点で誠実に全体水準を示しつつ、注目する現行 v3 だけ色を立てて差分（+2.2pt）をテキストで補う。"}
            </p>
          </ChartPanel>
        ) : (
          <ChartPanel data-coupling="pair" data-inset="pair">
            {isBefore ? (
              <ChartRow data-axis="twin-comparison" data-coupling="atom">
                <svg
                  viewBox="0 0 152 152"
                  className="chart-pie"
                  role="img"
                  aria-label="7カテゴリの円グラフ"
                >
                  {pieSlices.map((s) => (
                    <path
                      key={s.label}
                      d={s.path}
                      fill={s.color}
                      stroke="var(--color-bg-elevated)"
                      strokeWidth="1.5"
                    />
                  ))}
                </svg>
                <ul className="chart-legend" data-coupling="atom">
                  {pieSlices.map((s) => (
                    <li key={s.label}>
                      <span className="chart-swatch" style={{ backgroundColor: s.color }} />
                      <span data-salience="secondary">{s.label}</span>
                      <span data-salience="metadata">{s.value}%</span>
                    </li>
                  ))}
                </ul>
              </ChartRow>
            ) : (
              <div data-coupling="atom" data-inset="pair">
                {SHARE_DATA_GROUPED.map((item) => (
                  <div key={item.label}>
                    <ChartRow data-layout="row">
                      <span data-salience={item.emphasized ? "primary" : "secondary"}>
                        {item.label}
                      </span>
                      <span data-salience="metadata">{item.value}%</span>
                    </ChartRow>
                    <ChartBar>
                      <ChartFill
                        style={{
                          width: `${item.value * 2.2}%`,
                          backgroundColor: item.emphasized
                            ? "var(--color-accent)"
                            : "var(--color-ink-tertiary)",
                        }}
                      />
                    </ChartBar>
                  </div>
                ))}
              </div>
            )}
            <p className="demo-note" data-salience="supporting">
              {isBefore
                ? "凡例とスライスを視線が往復し、「共有リンク 7%」と「ウィジェット 6%」の差も角度では判別できない。"
                : "長い順に並べた水平棒グラフ＋上位3件以外を「その他」に畳むことで、1位が「検索 34%」と 1 秒で伝わる。"}
            </p>
          </ChartPanel>
        )}
      </div>
    </div>
  );
}

function ChartPanel(props: ComponentProps<"div">) {
  return <div className="chart-panel" {...props} />;
}

function ChartRow(props: ComponentProps<"div">) {
  return <div className="chart-row" {...props} />;
}

function ChartBar(props: ComponentProps<"div">) {
  return <div className="chart-bar-track" {...props} />;
}

function ChartFill(props: ComponentProps<"div">) {
  return <div className="chart-bar-fill" {...props} />;
}
