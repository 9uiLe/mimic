import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";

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
  const reactId = useId();
  const tablistId = `${reactId}-tablist`;
  const [ready, setReady] = useState(false);
  const [activeId, setActiveId] = useState(lanes[0]?.id ?? "web-desktop");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setReady(true);
  }, []);

  const focusTab = (index: number) => {
    const next = lanes[index];
    if (!next) return;
    setActiveId(next.id);
    tabRefs.current[index]?.focus();
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!lanes.length) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusTab((index + 1) % lanes.length);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusTab((index - 1 + lanes.length) % lanes.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusTab(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusTab(lanes.length - 1);
    }
  };

  return (
    <div
      className="platform-tabs"
      data-coupling="group"
      data-platform-tabs={ready ? "ready" : "ssr"}
    >
      {ready ? (
        <div
          className="platform-tablist"
          id={tablistId}
          role="tablist"
          aria-label="プラットフォーム"
          data-layout="row"
          data-coupling="pair"
        >
          {lanes.map((lane, index) => {
            const selected = lane.id === activeId;
            return (
              <button
                key={lane.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${reactId}-tab-${lane.id}`}
                aria-selected={selected}
                aria-controls={`${reactId}-panel-${lane.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(lane.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                {lane.label}
              </button>
            );
          })}
        </div>
      ) : null}
      {lanes.map((lane) => {
        const selected = lane.id === activeId;
        const hidden = ready && !selected;
        return (
          <article
            key={lane.id}
            className="lane"
            id={`${reactId}-panel-${lane.id}`}
            role={ready ? "tabpanel" : undefined}
            aria-labelledby={ready ? `${reactId}-tab-${lane.id}` : undefined}
            hidden={hidden}
            data-archetype="PlatformLaneSpec"
            data-coupling="pair"
            data-inset="group"
            data-polarity={lane.status === "not-applicable" ? "notApplicable" : "neutral"}
          >
            <h3 data-slot="title" data-salience="primary">
              {lane.label}
            </h3>
            <div data-slot="body" data-coupling="atom">
              {lane.status === "not-applicable" ? (
                <p data-salience="secondary">
                  <strong>対象外。</strong>
                  {lane.reason}
                </p>
              ) : (
                <>
                  <p data-salience="metadata">役割: {lane.role}</p>
                  <p data-salience="secondary">{lane.principles?.join(" ")}</p>
                  <p data-salience="secondary">{lane.constraints?.join(" ")}</p>
                  <p data-salience="secondary">{lane.interactions?.join(" ")}</p>
                  <p data-salience="metadata">{lane.detectionNotes}</p>
                </>
              )}
              {lane.status === "not-applicable" ? null : (
                <p data-salience="secondary">{lane.markdown}</p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
