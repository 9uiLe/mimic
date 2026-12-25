import { useState } from "react";

export const demoContract = {
  id: "thumb-heatmap",
  states: ["before", "after"] as const,
};

type Hand = "right" | "left";
type Zone = "natural" | "stretch" | "hard";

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
  natural: "oklch(0.55 0.12 160)",
  stretch: "oklch(0.75 0.1 90)",
  hard: "oklch(0.82 0.04 40)",
};

export default function ThumbHeatmapDemo() {
  const [hand, setHand] = useState<Hand>("right");
  const [highlight, setHighlight] = useState<Zone | "all">("all");
  const mode = hand === "right" ? "before" : "after";

  return (
    <div className="demo" data-demo-id="thumb-heatmap" data-demo-state={mode}>
      <fieldset className="demo-toolbar" aria-label="持つ手">
        <button type="button" aria-pressed={hand === "right"} onClick={() => setHand("right")}>
          右手で持つ
        </button>
        <button type="button" aria-pressed={hand === "left"} onClick={() => setHand("left")}>
          左手で持つ
        </button>
      </fieldset>
      <fieldset className="demo-toolbar" aria-label="強調するゾーン">
        {(["all", "natural", "stretch", "hard"] as const).map((zone) => (
          <button
            key={zone}
            type="button"
            aria-pressed={highlight === zone}
            onClick={() => setHighlight(zone)}
          >
            {zone === "all" ? "すべて" : ZONE_LABEL[zone]}
          </button>
        ))}
      </fieldset>
      <svg
        viewBox="0 0 220 420"
        role="img"
        aria-label={`片手持ちの親指ゾーン（${hand === "right" ? "右手" : "左手"}）`}
        className="phone-map"
      >
        <rect
          x="4"
          y="4"
          width="212"
          height="412"
          rx="28"
          fill="var(--color-surface)"
          stroke="var(--color-border)"
          strokeWidth="3"
        />
        {[0, 1, 2, 3, 4, 5].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const z = zoneAt(r, c, hand);
            const dim = highlight !== "all" && highlight !== z;
            return (
              <rect
                key={`${r}-${c}`}
                x={16 + c * 47}
                y={30 + r * 62}
                width="44"
                height="59"
                rx="6"
                fill={FILL[z]}
                opacity={dim ? 0.18 : 0.9}
              />
            );
          }),
        )}
        <circle cx={hand === "right" ? 196 : 24} cy="392" r="12" fill="var(--color-text)" />
      </svg>
      <ul className="legend">
        {(Object.keys(ZONE_LABEL) as Zone[]).map((z) => (
          <li key={z}>
            <span className="swatch" style={{ background: FILL[z] }} />
            {ZONE_LABEL[z]}
          </li>
        ))}
      </ul>
      <p className="demo-note">
        右手で持つと、親指の付け根がある右下から弧を描くように届きます。左手では左右が反転します。左右どちらの手でも届きやすいのは、画面下部の中央付近です。図は一般的な傾向を示す模式図です。
      </p>
    </div>
  );
}
