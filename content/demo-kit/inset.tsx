import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { DemoForbiddenCallerProps } from "../../schema/components";
import type { CouplingLevel } from "../../schema/crap";

export function Pad({
  as = "div",
  inset = "group",
  gap,
  hook,
  row,
  children,
  ...rest
}: DemoForbiddenCallerProps &
  Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
    as?: "div" | "section" | "article" | "li" | "span";
    inset?: CouplingLevel | "8/16" | "0/16" | "4/8";
    gap?: CouplingLevel;
    hook?: string;
    row?: boolean;
    style?: CSSProperties;
    ref?: Ref<HTMLDivElement>;
    children?: ReactNode;
  }) {
  const Tag = as as "div";
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Pad"
      data-kind="inset"
      data-inset={inset}
      data-layout={row ? "row" : undefined}
      data-coupling={gap}
    >
      {children}
    </Tag>
  );
}
