import { type ReactNode, useState } from "react";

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
  { label: "検索（主導線）", value: 34, emphasized: true, fillKey: "search" as const },
  { label: "ホーム", value: 27, emphasized: false, fillKey: "home" as const },
  { label: "通知", value: 18, emphasized: false, fillKey: "notice" as const },
  { label: "その他（4経路）", value: 21, emphasized: false, fillKey: "other" as const },
];

type CouplingLevel = "atom" | "pair" | "group" | "cluster" | "section";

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

type ChartPanelProps = {
  children: ReactNode;
  dataCoupling?: CouplingLevel;
  dataInset?: CouplingLevel;
};

function ChartPanel({ children, dataCoupling, dataInset }: ChartPanelProps) {
  return (
    <div className="chart-panel" data-coupling={dataCoupling} data-inset={dataInset}>
      {children}
    </div>
  );
}

type ChartRowProps = {
  children: ReactNode;
  dataAxis?: string;
  dataLayout?: string;
  dataCoupling?: CouplingLevel;
};

function ChartRow({ children, dataAxis, dataLayout, dataCoupling }: ChartRowProps) {
  return (
    <div
      className="chart-row"
      data-axis={dataAxis}
      data-layout={dataLayout}
      data-coupling={dataCoupling}
    >
      {children}
    </div>
  );
}

type ChartBarProps = {
  children: ReactNode;
  className?: string;
  ariaHidden?: boolean;
};

function ChartBar({ children, className, ariaHidden }: ChartBarProps) {
  return (
    <div className={className ?? "chart-bar-track"} aria-hidden={ariaHidden}>
      {children}
    </div>
  );
}

type ChartFillProps = {
  className?: string;
  retentionFill?: string;
  shareFill?: string;
};

function ChartFill({ className, retentionFill, shareFill }: ChartFillProps) {
  return (
    <div
      className={className ? `chart-bar-fill ${className}` : "chart-bar-fill"}
      data-retention-fill={retentionFill}
      data-share-fill={shareFill}
    />
  );
}

function axisFillClass(isBefore: boolean, idx: number): string {
  if (isBefore) {
    if (idx === 0) return "chart-axis-fill-v1-before";
    if (idx === 1) return "chart-axis-fill-v2-before";
    return "chart-axis-fill-v3-before";
  }
  if (idx === 2) return "chart-axis-fill-accent-after";
  return "chart-axis-fill-muted-after";
}

function retentionFillKey(isBefore: boolean, idx: number): string {
  return `${isBefore ? "before" : "after"}-${idx}`;
}

export default function ChartDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [vizCase, setVizCase] = useState<VizCase>("axis");
  const isBefore = mode === "before";

  const pieSlices = (() => {
    let acc = 0;
    return SHARE_DATA_FULL.map((item) => {
      const start = (acc / 100) * 360;
      acc += item.value;
      const end = (acc / 100) * 360;
      return {
        ...item,
        path: pieSlicePath(76, 76, 64, start, end),
      };
    });
  })();

  return (
    <div className="demo" data-demo-id="chart-viz" data-demo-state={mode} data-coupling="section">
      <form data-coupling="cluster" onSubmit={(event) => event.preventDefault()}>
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
          data-coupling="group"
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
          <ChartPanel dataCoupling="pair" dataInset="pair">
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
                {RETENTION_DATA.map((d, idx) => (
                  <div className="chart-axis-col" key={d.label}>
                    <span data-salience="primary">{d.value.toFixed(1)}%</span>
                    <ChartBar className="chart-axis-bar" ariaHidden>
                      <ChartFill
                        className={`chart-retention-fill ${axisFillClass(isBefore, idx)}`}
                        retentionFill={retentionFillKey(isBefore, idx)}
                      />
                    </ChartBar>
                    <span data-salience="secondary">{d.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="demo-note" data-salience="supporting">
              {isBefore
                ? "同じ 94.0% → 96.2%（+2.2pt）なのに、v3 が v1 の約 3 倍に見えて意思決定を誤らせる。"
                : "0% 起点で誠実に全体水準を示しつつ、注目する現行 v3 だけ色を立てて差分（+2.2pt）をテキストで補う。"}
            </p>
          </ChartPanel>
        ) : (
          <ChartPanel dataCoupling="pair" dataInset="pair">
            {isBefore ? (
              <ChartRow dataAxis="twin-comparison" dataCoupling="atom">
                <svg
                  viewBox="0 0 152 152"
                  className="chart-pie"
                  role="img"
                  aria-label="7カテゴリの円グラフ"
                >
                  {pieSlices.map((s, idx) => (
                    <path
                      key={s.label}
                      className="chart-pie-slice"
                      data-pie-slice={String(idx)}
                      d={s.path}
                      stroke="var(--color-bg-elevated)"
                      strokeWidth="1.5"
                    />
                  ))}
                </svg>
                <ul className="chart-legend">
                  {pieSlices.map((s, idx) => (
                    <li key={s.label}>
                      <span className="chart-swatch" data-pie-slice={String(idx)} />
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
                    <ChartRow dataLayout="row">
                      <span data-salience={item.emphasized ? "primary" : "secondary"}>
                        {item.label}
                      </span>
                      <span data-salience="metadata">{item.value}%</span>
                    </ChartRow>
                    <ChartBar>
                      <ChartFill
                        className={
                          item.emphasized ? "chart-bar-fill-emphasis" : "chart-bar-fill-muted"
                        }
                        shareFill={item.fillKey}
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
      <p className="demo-note" data-salience="supporting">
        「Y軸の切り取り」と「7カテゴリ円グラフ」の2つの典型的な失敗パターンを、Before / After
        で切り替えて見やすさと誤認の起きやすさを比べてみてください。
      </p>
    </div>
  );
}
