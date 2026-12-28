import type { ReactNode } from "react";
import type { ForbiddenCallerProps } from "../../../../schema/components";

export interface LaneBlockProps extends ForbiddenCallerProps {
  children: ReactNode;
}

export function LaneBlock({ children }: LaneBlockProps) {
  return (
    <div
      className="lane-block"
      data-component="LaneBlock"
      data-kind="surface"
      data-coupling="pair"
      data-inset="pair"
    >
      {children}
    </div>
  );
}
