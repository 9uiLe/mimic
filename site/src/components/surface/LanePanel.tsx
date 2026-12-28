import type { ReactNode } from "react";
import type { ForbiddenCallerProps } from "../../../../schema/components";
import type { Polarity } from "../../../../schema/crap";

export interface LanePanelProps extends ForbiddenCallerProps {
  polarity?: Polarity;
  engPanel?: boolean;
  children: ReactNode;
}

export function LanePanel({ polarity, engPanel = false, children }: LanePanelProps) {
  return (
    <article
      className={engPanel ? "lane eng-panel" : "lane"}
      data-component="LanePanel"
      data-kind="surface"
      data-archetype={engPanel ? undefined : "PlatformLaneSpec"}
      data-coupling="pair"
      data-inset="group"
      data-polarity={polarity}
    >
      {children}
    </article>
  );
}
