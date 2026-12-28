import type { ReactNode } from "react";
import type { ForbiddenCallerProps } from "../../../../schema/components";

export interface LaneNotesProps extends ForbiddenCallerProps {
  children: ReactNode;
}

export function LaneNotes({ children }: LaneNotesProps) {
  return (
    <div className="lane-notes" data-component="LaneNotes" data-kind="content" data-coupling="pair">
      {children}
    </div>
  );
}
