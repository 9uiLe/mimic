import { Fragment, type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { roleLabel, roleTone } from "../lib/status-labels";
import * as Content from "./content/react";
import * as Inset from "./inset/react";
import * as Layout from "./layout/react";
import * as Surface from "./surface/react";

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
    <div className="platform-tabs" data-coupling="pair" data-platform-tabs="ready">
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
            <Surface.LanePanel
              polarity={lane.status === "not-applicable" ? "notApplicable" : "neutral"}
            >
              <div className="lane-header" data-layout="row" data-coupling="pair">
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
              <div className="lane-body" data-slot="body" data-coupling="group">
                {lane.status === "not-applicable" ? (
                  <p data-salience="secondary">
                    <strong>対象外。</strong>
                    {renderInlineCode(lane.reason ?? "")}
                  </p>
                ) : (
                  <>
                    <div className="lane-grid" data-layout="grid" data-coupling="group">
                      {lane.principles?.length ? (
                        <Surface.LaneBlock>
                          <h4 className="lane-block-title" data-salience="metadata">
                            原則
                          </h4>
                          <Inset.List as="ul" gap="atom" compact>
                            {lane.principles.map((item) => (
                              <li key={item} data-salience="secondary">
                                {renderInlineCode(item)}
                              </li>
                            ))}
                          </Inset.List>
                        </Surface.LaneBlock>
                      ) : null}
                      {lane.constraints?.length ? (
                        <Surface.LaneBlock>
                          <h4 className="lane-block-title" data-salience="metadata">
                            制約
                          </h4>
                          <Inset.List as="ul" gap="atom" compact>
                            {lane.constraints.map((item) => (
                              <li key={item} data-salience="secondary">
                                {renderInlineCode(item)}
                              </li>
                            ))}
                          </Inset.List>
                        </Surface.LaneBlock>
                      ) : null}
                      {lane.interactions?.length ? (
                        <Surface.LaneBlock>
                          <h4 className="lane-block-title" data-salience="metadata">
                            インタラクション
                          </h4>
                          <Inset.List as="ul" gap="atom" compact>
                            {lane.interactions.map((item) => (
                              <li key={item} data-salience="secondary">
                                {renderInlineCode(item)}
                              </li>
                            ))}
                          </Inset.List>
                        </Surface.LaneBlock>
                      ) : null}
                      {lane.detectionNotes ? (
                        <Surface.LaneBlock>
                          <h4 className="lane-block-title" data-salience="metadata">
                            機械検知メモ
                          </h4>
                          <p data-salience="secondary">{renderInlineCode(lane.detectionNotes)}</p>
                        </Surface.LaneBlock>
                      ) : null}
                    </div>
                    {paragraphs.length > 0 ? (
                      <>
                        <Layout.Divider />
                        <Content.LaneNotes>
                          {paragraphs.map((para) => (
                            <p key={para.slice(0, 32)} data-salience="secondary">
                              {renderInlineCode(para)}
                            </p>
                          ))}
                        </Content.LaneNotes>
                      </>
                    ) : null}
                  </>
                )}
              </div>
            </Surface.LanePanel>
          </div>
        );
      })}
    </div>
  );
}
