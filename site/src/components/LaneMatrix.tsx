import { Fragment, type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { roleLabel, roleTone } from "../lib/status-labels";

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

function renderInlineCode(text: string): ReactNode[] {
  const parts = text.split(/`([^`]+)`/g);
  return parts.map((part, index) => {
    const key = `${index}-${part.slice(0, 12)}`;
    if (index % 2 === 1) {
      return <code key={key}>{part}</code>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

function splitMarkdownParagraphs(markdown: string): string[] {
  return markdown
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith("#"))
        .join(" "),
    )
    .filter(Boolean);
}

export default function LaneMatrix({ lanes }: { lanes: LaneView[] }) {
  const reactId = useId();
  const tablistId = `${reactId}-tablist`;
  const [activeId, setActiveId] = useState(lanes[0]?.id ?? "web-desktop");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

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
    <div className="platform-tabs" data-coupling="group" data-platform-tabs="ready">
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
      {lanes.map((lane) => {
        const selected = lane.id === activeId;
        const effectiveRole =
          lane.status === "not-applicable" ? "not-applicable" : (lane.role ?? "applies");
        const paragraphs =
          lane.status === "not-applicable" ? [] : splitMarkdownParagraphs(lane.markdown);
        return (
          <div
            key={lane.id}
            id={`${reactId}-panel-${lane.id}`}
            role="tabpanel"
            aria-labelledby={`${reactId}-tab-${lane.id}`}
            hidden={!selected}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: WAI-ARIA APG tabs require a focusable tabpanel
            tabIndex={0}
          >
            <article
              className="lane"
              data-archetype="PlatformLaneSpec"
              data-coupling="pair"
              data-inset="group"
              data-polarity={lane.status === "not-applicable" ? "notApplicable" : "neutral"}
            >
              <div className="lane-header" data-layout="row">
                <h3 data-slot="title" data-salience="primary">
                  {lane.label}
                </h3>
                <span
                  className={`role-badge role-badge-${roleTone(effectiveRole)}`}
                  data-salience="metadata"
                >
                  {roleLabel(effectiveRole)}
                </span>
              </div>
              <div className="lane-body" data-slot="body">
                {lane.status === "not-applicable" ? (
                  <p data-salience="secondary">
                    <strong>対象外。</strong>
                    {renderInlineCode(lane.reason ?? "")}
                  </p>
                ) : (
                  <>
                    <div className="lane-grid">
                      {lane.principles?.length ? (
                        <div className="lane-block" data-inset="pair">
                          <h4 className="lane-block-title" data-salience="metadata">
                            原則
                          </h4>
                          <ul className="lane-list" data-coupling="atom">
                            {lane.principles.map((item) => (
                              <li key={item} data-salience="secondary">
                                {renderInlineCode(item)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {lane.constraints?.length ? (
                        <div className="lane-block" data-inset="pair">
                          <h4 className="lane-block-title" data-salience="metadata">
                            制約
                          </h4>
                          <ul className="lane-list" data-coupling="atom">
                            {lane.constraints.map((item) => (
                              <li key={item} data-salience="secondary">
                                {renderInlineCode(item)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {lane.interactions?.length ? (
                        <div className="lane-block" data-inset="pair">
                          <h4 className="lane-block-title" data-salience="metadata">
                            インタラクション
                          </h4>
                          <ul className="lane-list" data-coupling="atom">
                            {lane.interactions.map((item) => (
                              <li key={item} data-salience="secondary">
                                {renderInlineCode(item)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {lane.detectionNotes ? (
                        <div className="lane-block" data-inset="pair">
                          <h4 className="lane-block-title" data-salience="metadata">
                            機械検知メモ
                          </h4>
                          <p data-salience="secondary">{renderInlineCode(lane.detectionNotes)}</p>
                        </div>
                      ) : null}
                    </div>
                    {paragraphs.length > 0 ? (
                      <div className="lane-notes">
                        {paragraphs.map((para) => (
                          <p key={para.slice(0, 32)} data-salience="secondary">
                            {renderInlineCode(para)}
                          </p>
                        ))}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}
