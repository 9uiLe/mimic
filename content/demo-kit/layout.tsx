import type { FormEvent, ReactNode } from "react";
import type { CouplingLevel } from "../../schema/crap";
import type { ForbiddenCallerProps } from "../../schema/components";

type DataAttrs = Record<`data-${string}`, string | number | boolean | undefined>;

type LayoutTag = "div" | "section" | "article" | "form" | "ul" | "ol" | "nav" | "header";

type SharedLayout = ForbiddenCallerProps &
  DataAttrs & {
    as?: LayoutTag;
    id?: string;
    role?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    children?: ReactNode;
    hook?: string;
    onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  };

export function DemoRoot({
  demoId,
  state,
  theme,
  gap = "cluster",
  hook,
  children,
  ...rest
}: ForbiddenCallerProps &
  DataAttrs & {
    demoId: string;
    state: string;
    theme?: string;
    gap?: CouplingLevel;
    hook?: string;
    children?: ReactNode;
  }) {
  return (
    <div
      {...rest}
      className={hook ? `demo ${hook}` : "demo"}
      data-component="DemoRoot"
      data-kind="layout"
      data-demo-id={demoId}
      data-demo-state={state}
      data-theme={theme}
      data-coupling={gap}
    >
      {children}
    </div>
  );
}

export function Stack({
  as = "div",
  gap,
  hook,
  children,
  ...rest
}: SharedLayout & { gap: CouplingLevel }) {
  const Tag = as;
  return (
    <Tag {...rest} className={hook} data-component="Stack" data-kind="layout" data-coupling={gap}>
      {children}
    </Tag>
  );
}

export function Row({
  as = "div",
  gap,
  hook,
  children,
  ...rest
}: SharedLayout & { gap: CouplingLevel }) {
  const Tag = as;
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Row"
      data-kind="layout"
      data-layout="row"
      data-coupling={gap}
    >
      {children}
    </Tag>
  );
}

export function Grid({
  as = "div",
  gap,
  kind = "grid",
  hook,
  children,
  ...rest
}: SharedLayout & { gap: CouplingLevel; kind?: "grid" | "card-grid" }) {
  const Tag = as;
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Grid"
      data-kind="layout"
      data-layout={kind}
      data-coupling={gap}
    >
      {children}
    </Tag>
  );
}
