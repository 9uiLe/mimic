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

export default function LaneMatrix({ lanes }: { lanes: LaneView[] }) {
  return (
    <div data-axis="lane-matrix" data-coupling="group">
      {lanes.map((lane) => (
        <article
          key={lane.id}
          className="lane"
          data-archetype="PlatformLaneSpec"
          data-coupling="pair"
          data-inset="group"
          data-polarity={lane.status === "not-applicable" ? "notApplicable" : "neutral"}
        >
          <h3 data-slot="title" data-salience="secondary">
            {lane.label}
          </h3>
          <div data-slot="body" data-coupling="atom">
            {lane.status === "not-applicable" ? (
              <p data-salience="supporting">
                <strong>対象外。</strong>
                {lane.reason}
              </p>
            ) : (
              <>
                <p data-salience="metadata">役割: {lane.role}</p>
                <p data-salience="supporting">{lane.principles?.join(" ")}</p>
                <p data-salience="supporting">{lane.constraints?.join(" ")}</p>
                <p data-salience="supporting">{lane.interactions?.join(" ")}</p>
                <p data-salience="metadata">{lane.detectionNotes}</p>
              </>
            )}
            {lane.status === "not-applicable" ? null : (
              <p data-salience="supporting">{lane.markdown}</p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
