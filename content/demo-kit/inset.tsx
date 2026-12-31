import type { ReactNode } from "react";
import type { CouplingLevel } from "../../schema/crap";
import type { ForbiddenCallerProps } from "../../schema/components";

type DataAttrs = Record<`data-${string}`, string | number | boolean | undefined>;

export function Pad({
  as = "div",
  inset = "group",
  gap,
  children,
  ...rest
}: ForbiddenCallerProps &
  DataAttrs & {
    as?: "div" | "section" | "article" | "li" | "span";
    inset?: CouplingLevel | "8/16" | "0/16" | "4/8";
    gap?: CouplingLevel;
    hook?: string;
    children?: ReactNode;
  }) {
  const Tag = as;
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Pad"
      data-kind="inset"
      data-inset={inset}
      data-coupling={gap}
    >
      {children}
    </Tag>
  );
}
