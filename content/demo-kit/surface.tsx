import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import type { CouplingLevel } from "../../schema/crap";
import type { ForbiddenCallerProps } from "../../schema/components";

type DataAttrs = Record<`data-${string}`, string | number | boolean | undefined>;

type PreviewTag = "div" | "article" | "section" | "ul" | "form" | "aside";

export function Preview({
  as = "div",
  gap,
  panel,
  hook,
  children,
  ...rest
}: ForbiddenCallerProps &
  DataAttrs & {
    as?: PreviewTag;
    gap?: CouplingLevel;
    panel?: "before" | "after";
    hook?: string;
    children?: ReactNode;
  }) {
  const Tag = as;
  return (
    <Tag
      {...rest}
      className={hook}
      data-component="Preview"
      data-kind="surface"
      data-preview-frame=""
      data-demo-panel={panel}
      data-inset="preview"
      data-coupling={gap}
    >
      {children}
    </Tag>
  );
}

type ButtonVariant = "primary" | "secondary" | "flat" | "danger";

export function Button({
  variant = "secondary",
  hook,
  children,
  type = "button",
  ...rest
}: ForbiddenCallerProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style"> & {
    variant?: ButtonVariant;
    hook?: string;
    children?: ReactNode;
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
      data-inset="8/16"
    >
      {children}
    </button>
  );
}

export function PrimaryButton({
  hook,
  children,
  type = "button",
  ...rest
}: ForbiddenCallerProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style"> & {
    hook?: string;
    children?: ReactNode;
  }) {
  return (
    <button
      {...rest}
      type={type}
      className={hook ? `cta-primary ${hook}` : "cta-primary"}
      data-component="PrimaryButton"
      data-kind="surface"
      data-inset="8/16"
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
}: ForbiddenCallerProps &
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
}: ForbiddenCallerProps &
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
}: ForbiddenCallerProps &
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
