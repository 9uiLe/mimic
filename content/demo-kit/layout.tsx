import type {
  CSSProperties,
  FormEvent,
  HTMLAttributes,
  KeyboardEventHandler,
  MouseEventHandler,
  ReactNode,
  Ref,
} from "react";
import type { DemoForbiddenCallerProps } from "../../schema/components";
import type { CouplingLevel } from "../../schema/crap";

type LayoutTag =
  | "div"
  | "section"
  | "article"
  | "form"
  | "ul"
  | "ol"
  | "li"
  | "nav"
  | "header"
  | "span"
  | "p"
  | "button"
  | "label"
  | "table"
  | "main";

type SharedLayout = DemoForbiddenCallerProps &
  Omit<HTMLAttributes<HTMLElement>, "className" | "style"> & {
    type?: "button" | "submit" | "reset";
    htmlFor?: string;
    as?: LayoutTag;
    hook?: string;
    style?: CSSProperties;
    ref?: Ref<HTMLDivElement>;
    onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
    children?: ReactNode;
  };

export function DemoRoot({
  demoId,
  state,
  theme,
  gap = "cluster",
  hook,
  children,
  ...rest
}: DemoForbiddenCallerProps &
  Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
    demoId: string;
    state: string;
    theme?: string;
    gap?: CouplingLevel;
    hook?: string;
    children?: ReactNode;
    onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
    onMouseDown?: MouseEventHandler<HTMLDivElement>;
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
}: SharedLayout & { gap?: CouplingLevel }) {
  const Tag = as as "div";
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Stack"
      data-kind="layout"
      {...(gap ? { "data-coupling": gap } : {})}
    >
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
}: SharedLayout & { gap?: CouplingLevel }) {
  const Tag = as as "div";
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Row"
      data-kind="layout"
      data-layout="row"
      {...(gap ? { "data-coupling": gap } : {})}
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
  const Tag = as as "div";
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
