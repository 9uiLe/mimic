import { useState } from "react";

export type LaneView = {
  id: string;
  label: string;
  status: "applies" | "not-applicable";
  role?: string;
  reason?: string;
  principles?: string[];
  constraints?: string[];
  interactions?: string[];
  detectionNotes?: string;
  markdown: string;
};

export default function LaneTabs({ lanes }: { lanes: LaneView[] }) {
  const [active, setActive] = useState(lanes[0]?.id ?? "");
  const current = lanes.find((lane) => lane.id === active) ?? lanes[0];

  if (!current) return null;

  return (
    <div>
      <div className="lane-tabs segmented" role="tablist" aria-label="プラットフォーム">
        {lanes.map((lane) => (
          <button
            key={lane.id}
            type="button"
            role="tab"
            aria-selected={lane.id === current.id}
            onClick={() => setActive(lane.id)}
          >
            {lane.label}
          </button>
        ))}
      </div>
      <div className="lane" role="tabpanel">
        {current.status === "not-applicable" ? (
          <p>
            <strong>対象外。</strong>
            {current.reason}
          </p>
        ) : (
          <>
            <p>役割: {current.role}</p>
            <h3>原則</h3>
            <ul>
              {current.principles?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>制約</h3>
            <ul>
              {current.constraints?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>インタラクション</h3>
            <ul>
              {current.interactions?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>{current.detectionNotes}</p>
          </>
        )}
        <p>{current.markdown}</p>
      </div>
    </div>
  );
}
