import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import type { DemoForbiddenCallerProps } from "../../schema/components";
import type { CouplingLevel } from "../../schema/crap";

type DataAttrs = Record<`data-${string}`, string | number | boolean | undefined>;

type PreviewTag = "div" | "article" | "section" | "ul" | "form" | "aside" | "svg";

export function Preview({
  as = "div",
  gap,
  panel,
  hook,
  children,
  ...rest
}: DemoForbiddenCallerProps &
  Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
    as?: PreviewTag;
    gap?: CouplingLevel;
    panel?: "before" | "after" | undefined;
    hook?: string;
    style?: CSSProperties;
    children?: ReactNode;
    ref?: Ref<HTMLDivElement>;
    viewBox?: string;
    width?: string | number;
  }) {
  const Tag = as as "div";
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Preview"
      data-kind="surface"
      data-preview-frame=""
      data-demo-panel={panel}
      data-inset="preview"
      {...(gap ? { "data-coupling": gap } : {})}
    >
      {children}
    </Tag>
  );
}

type ButtonVariant = "primary" | "secondary" | "flat" | "danger";

export function Button({
  variant = "secondary",
  hook,
  inset = "8/16",
  children,
  type = "button",
  ...rest
}: DemoForbiddenCallerProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    variant?: ButtonVariant;
    hook?: string;
    inset?: "8/16" | "4/8" | "4/0" | "4" | "4/16";
    children?: ReactNode;
    ref?: Ref<HTMLButtonElement>;
  }) {
  const variantClass =
    variant === "primary"
      ? "cta-primary"
      : variant === "flat"
        ? "cta-flat"
        : variant === "danger"
          ? "danger-soft"
          : "cta-secondary";
  return (
    <button
      {...rest}
      type={type}
      className={hook ? `${variantClass} ${hook}` : variantClass}
      data-component="Button"
      data-kind="surface"
      data-inset={inset}
    >
      {children}
    </button>
  );
}

export function PrimaryButton({
  hook,
  inset = "8/16",
  children,
  type = "button",
  ...rest
}: DemoForbiddenCallerProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    hook?: string;
    inset?: "8/16" | "4/8" | "4/0" | "4" | "4/16";
    children?: ReactNode;
    ref?: Ref<HTMLButtonElement>;
  }) {
  return (
    <button
      {...rest}
      type={type}
      className={hook ? `cta-primary ${hook}` : "cta-primary"}
      data-component="PrimaryButton"
      data-kind="surface"
      data-inset={inset}
    >
      {children}
    </button>
  );
}

export function Field({
  gap = "pair",
  inset = "group",
  legend,
  hook,
  children,
  ...rest
}: DemoForbiddenCallerProps &
  DataAttrs & {
    gap?: CouplingLevel;
    inset?: CouplingLevel;
    legend?: ReactNode;
    hook?: string;
    children?: ReactNode;
  }) {
  return (
    <fieldset
      {...rest}
      className={hook ? `demo-vars ${hook}` : "demo-vars"}
      data-component="Field"
      data-kind="surface"
      data-inset={inset}
      data-coupling={gap}
    >
      {legend ? <legend>{legend}</legend> : null}
      {children}
    </fieldset>
  );
}

export function Input({
  hook,
  ...rest
}: DemoForbiddenCallerProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "style"> & {
    hook?: string;
  }) {
  return (
    <input
      {...rest}
      className={hook}
      data-component="Input"
      data-kind="surface"
      data-inset="8/16"
    />
  );
}

export function Badge({
  hook,
  children,
  ...rest
}: DemoForbiddenCallerProps &
  DataAttrs & {
    hook?: string;
    children?: ReactNode;
  }) {
  return (
    <span
      {...rest}
      className={hook ? `badge ${hook}` : "badge"}
      data-component="Badge"
      data-kind="surface"
      data-inset="4/8"
    >
      {children}
    </span>
  );
}
