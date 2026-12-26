import { useState } from "react";

type Hand = "right" | "left";
type Zone = "natural" | "stretch" | "hard";
type DemoMode = "before" | "after";

const ZONE_LABEL: Record<Zone, string> = {
  natural: "自然に届く（Natural）",
  stretch: "伸ばせば届く（Stretch）",
  hard: "持ち替えが必要（Hard-to-reach）",
};

const RIGHT_ZONES: Zone[][] = [
  ["hard", "hard", "hard", "hard"],
  ["hard", "stretch", "hard", "hard"],
  ["stretch", "natural", "stretch", "hard"],
  ["natural", "natural", "natural", "stretch"],
  ["natural", "natural", "natural", "natural"],
  ["stretch", "natural", "natural", "natural"],
];

function zoneAt(row: number, col: number, hand: Hand): Zone {
  const c = hand === "right" ? col : 3 - col;
  return RIGHT_ZONES[row]?.[c] ?? "hard";
}

const FILL: Record<Zone, string> = {
  natural: "oklch(0.55 0.12 250)",
  stretch: "oklch(0.75 0.08 250)",
  hard: "oklch(0.9 0.03 250)",
};

export default function ThumbZoneDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [hand, setHand] = useState<Hand>("right");
  const [highlight, setHighlight] = useState<Zone | "all">("all");
  const showZones = mode === "after";

  return (
    <div className="demo" data-demo-id="thumb-heatmap" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="親指ゾーン図の表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（ゾーンなし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（到達しやすさを可視化）
        </button>
      </div>
      {showZones ? (
        <>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="持つ手"
          >
            <button
              type="button"
              role="tab"
              aria-selected={hand === "right"}
              onClick={() => setHand("right")}
            >
              右手で持つ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={hand === "left"}
              onClick={() => setHand("left")}
            >
              左手で持つ
            </button>
          </div>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="強調するゾーン"
          >
            {(["all", "natural", "stretch", "hard"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={highlight === value}
                onClick={() => setHighlight(value)}
              >
                {value === "all" ? "すべて" : ZONE_LABEL[value]}
              </button>
            ))}
          </div>
        </>
      ) : null}
      <svg
        viewBox="0 0 220 420"
        width="100%"
        role="img"
        aria-label={
          showZones
            ? `片手持ちの親指ゾーン（${hand === "right" ? "右手" : "左手"}）`
            : "ゾーン分けのない端末図"
        }
        className="phone-map"
        data-typography-exempt={showZones ? undefined : "before-demo"}
        data-spacing-exempt={showZones ? undefined : "before-demo"}
      >
        <rect
          x="4"
          y="4"
          width="212"
          height="412"
          rx="28"
          fill="var(--color-bg-elevated)"
          stroke="var(--color-line-strong)"
          strokeWidth="3"
        />
        {showZones ? (
          [0, 1, 2, 3, 4, 5].flatMap((row) =>
            [0, 1, 2, 3].map((col) => {
              const zone = zoneAt(row, col, hand);
              const dim = highlight !== "all" && highlight !== zone;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={16 + col * 47}
                  y={30 + row * 62}
                  width="44"
                  height="59"
                  rx="6"
                  fill={FILL[zone]}
                  opacity={dim ? 0.18 : 0.9}
                />
              );
            }),
          )
        ) : (
          <text x="110" y="210" textAnchor="middle" fill="var(--color-ink-secondary)">
            画面全体が同じ到達しやすさに見える
          </text>
        )}
      </svg>
      {showZones ? (
        <ul className="legend" data-layout="row" data-coupling="group">
          {(["natural", "stretch", "hard"] as Zone[]).map((zone) => (
            <li key={zone} data-salience="metadata">
              <span className="swatch" style={{ background: FILL[zone] }} />
              {ZONE_LABEL[zone]}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {showZones
          ? "右手で持つと右下から弧を描くように届きます。左右どちらでも届きやすいのは画面下部の中央付近です。図は一般的な傾向を示す模式図です。"
          : "ゾーンを意識しない配置では、上部の隅も下部も同じように押せると誤解しやすいです。After で到達しやすさの差を確認してください。"}
      </p>
    </div>
  );
}
