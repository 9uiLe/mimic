import type { ReactNode } from "react";
import type { ForbiddenCallerProps } from "../../../../schema/components";
import type { CouplingLevel } from "../../../../schema/crap";

export interface ListProps extends ForbiddenCallerProps {
  as?: "ul" | "ol";
  gap: CouplingLevel;
  compact?: boolean;
  children: ReactNode;
}

export function List({ as = "ul", gap, compact = false, children }: ListProps) {
  const Tag = as;
  return (
    <Tag
      className={compact ? "lane-list" : undefined}
      data-component="List"
      data-kind="inset"
      data-coupling={gap}
    >
      {children}
    </Tag>
  );
}
