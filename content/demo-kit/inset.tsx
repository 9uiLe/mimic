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
  Omit<HTMLAttributes<HTMLElement>, "className"> & {
    type?: "button" | "submit" | "reset";
    onCancel?: (event: { preventDefault: () => void }) => void;
    as?: "div" | "section" | "article" | "li" | "span" | "p" | "button" | "main" | "dialog" | "ul";
    inset?: CouplingLevel | "8/16" | "0/16" | "4/8" | "4/0" | "4" | "4/16" | "0";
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
