import { useState } from "react";

type Hand = "right" | "left";
type Zone = "natural" | "stretch" | "hard";

const ZONE_LABEL: Record<Zone, string> = {
  natural: "自然に届く",
  stretch: "伸ばせば届く",
  hard: "持ち替えが必要",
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
  const [hand, setHand] = useState<Hand>("right");
  const [highlight, setHighlight] = useState<Zone | "all">("all");

  return (
    <div className="demo" data-demo-id="thumb-heatmap" data-demo-state="after">
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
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
        data-coupling="group"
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
      <svg
        viewBox="0 0 220 420"
        width="100%"
        role="img"
        aria-label={`片手持ちの親指ゾーン（${hand === "right" ? "右手" : "左手"}）`}
        className="preview-frame phone-map"
        data-preview-frame=""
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
        {[0, 1, 2, 3, 4, 5].flatMap((row) =>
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
        )}
      </svg>
      <ul className="legend" data-layout="row" data-coupling="group">
        {(["natural", "stretch", "hard"] as Zone[]).map((zone) => (
          <li key={zone} data-salience="metadata">
            <span className="swatch" style={{ background: FILL[zone] }} />
            {ZONE_LABEL[zone]}
          </li>
        ))}
      </ul>
      <p className="demo-note" data-salience="secondary">
        右手で持つと、親指の付け根がある右下から弧を描くように届きます。画面下部の中央から右寄りが最も楽で、左上の隅と上端は持ち替えが必要になりやすい範囲です。左手で持つと左右が反転します。そのため、左右どちらの手でも届きやすいのは、画面下部の中央付近です。
      </p>
    </div>
  );
}
