import type {
  ButtonHTMLAttributes,
  CSSProperties,
  ElementType,
  FieldsetHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import type { CouplingLevel } from "../../schema/crap";

type ForbiddenSpacingProps = {
  "data-inset"?: never;
  "data-coupling"?: never;
};

type DataAttrs = {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

type CommonProps = ForbiddenSpacingProps &
  DataAttrs & {
    id?: string;
    role?: string;
    tabIndex?: number;
    hidden?: boolean;
    title?: string;
    className?: string | undefined;
    style?: HTMLAttributes<HTMLElement>["style"];
    children?: ReactNode;
    [attr: string]: unknown;
  };

function cx(...parts: Array<string | undefined | false>): string | undefined {
  const value = parts.filter(Boolean).join(" ").trim();
  return value || undefined;
}

type LayoutTag = string;

type LayoutProps = CommonProps &
  Omit<HTMLAttributes<HTMLElement>, "className" | "color"> & {
    as?: LayoutTag;
    gap?: CouplingLevel | undefined;
  };

function layoutAttrs(
  name: "DemoRoot" | "Stack" | "Row" | "Grid",
  gap: CouplingLevel | undefined,
  layout: "row" | "grid" | "card-grid" | undefined,
) {
  return {
    "data-component": name,
    "data-kind": "layout" as const,
    ...(gap ? { "data-coupling": gap } : {}),
    ...(layout ? { "data-layout": layout } : {}),
  };
}

function DemoRoot({
  as = "div",
  demoId,
  demoState,
  theme,
  gap: _gap,
  className,
  children,
  ...rest
}: LayoutProps & {
  demoId: string;
  demoState?: string;
  theme?: string;
}) {
  const Tag = as as ElementType;
  return (
    <Tag
      {...rest}
      className={cx("demo", className)}
      data-demo-id={demoId}
      data-demo-state={demoState}
      data-theme={theme}
      {...layoutAttrs("DemoRoot", "section", undefined)}
    >
      {children}
    </Tag>
  );
}

function Stack({ as = "div", gap, className, children, ...rest }: LayoutProps) {
  const Tag = as as ElementType;
  return (
    <Tag {...rest} className={className} {...layoutAttrs("Stack", gap, undefined)}>
      {children}
    </Tag>
  );
}

function Row({ as = "div", gap, className, children, ...rest }: LayoutProps) {
  const Tag = as as ElementType;
  return (
    <Tag {...rest} className={className} {...layoutAttrs("Row", gap, "row")}>
      {children}
    </Tag>
  );
}

function Grid({
  as = "div",
  gap,
  kind = "grid",
  className,
  children,
  ...rest
}: LayoutProps & { kind?: "grid" | "card-grid" }) {
  const Tag = as as ElementType;
  return (
    <Tag {...rest} className={className} {...layoutAttrs("Grid", gap, kind)}>
      {children}
    </Tag>
  );
}

type InsetProps = CommonProps &
  Omit<HTMLAttributes<HTMLElement>, "className" | "color"> & {
    as?: LayoutTag;
    inset: CouplingLevel | "preview";
    gap?: CouplingLevel | undefined;
    row?: boolean;
  };

function Pad({ as = "div", inset, gap, row, className, children, ...rest }: InsetProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      {...rest}
      className={className}
      data-component="Pad"
      data-kind="inset"
      data-inset={inset}
      {...(gap ? { "data-coupling": gap } : {})}
      {...(row ? { "data-layout": "row" } : {})}
    >
      {children}
    </Tag>
  );
}

type SurfaceTag = string;

type SurfaceBase = CommonProps & {
  as?: SurfaceTag;
  gap?: CouplingLevel | undefined;
  inset?: CouplingLevel | undefined;
};

function Preview({
  as = "div",
  gap,
  className,
  children,
  inset: _inset,
  ...rest
}: SurfaceBase & Omit<HTMLAttributes<HTMLElement>, "className" | "color">) {
  const Tag = as as ElementType;
  return (
    <Tag
      {...rest}
      className={cx("preview-frame", className)}
      data-preview-frame=""
      data-component="Preview"
      data-kind="surface"
      data-inset="preview"
      {...(gap ? { "data-coupling": gap } : {})}
    >
      {children}
    </Tag>
  );
}

function Card({
  as = "div",
  inset = "group",
  gap,
  className,
  children,
  ...rest
}: SurfaceBase & Omit<HTMLAttributes<HTMLElement>, "className" | "color">) {
  const Tag = as as ElementType;
  return (
    <Tag
      {...rest}
      className={className}
      data-component="Card"
      data-kind="surface"
      data-inset={inset}
      {...(gap ? { "data-coupling": gap } : {})}
    >
      {children}
    </Tag>
  );
}

type ButtonProps = ForbiddenSpacingProps &
  DataAttrs &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "color"> & {
    className?: string | undefined;
    tone?: "default" | "secondary" | "flat";
    ref?: Ref<HTMLButtonElement>;
  };

function Button({ className, tone = "default", type = "button", children, ...rest }: ButtonProps) {
  const toneClass =
    tone === "secondary" ? "cta-secondary" : tone === "flat" ? "cta-flat" : undefined;
  return (
    <button
      {...rest}
      type={type}
      className={cx(toneClass, className)}
      data-component="Button"
      data-kind="surface"
      data-inset="8/16"
    >
      {children}
    </button>
  );
}

function PrimaryButton({ className, type = "button", children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={cx("cta-primary", className)}
      data-component="PrimaryButton"
      data-kind="surface"
      data-inset="8/16"
    >
      {children}
    </button>
  );
}

type FieldProps = ForbiddenSpacingProps &
  DataAttrs & {
    className?: string | undefined;
    as?: "input" | "select" | "textarea";
    rows?: number;
    ref?: Ref<HTMLInputElement>;
  } & Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "color" | "size">;

function Field({ as = "input", className, ...rest }: FieldProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      {...rest}
      className={className}
      data-component="Field"
      data-kind="surface"
      data-inset="8/16"
    />
  );
}

function Fieldset({
  gap = "pair",
  inset = "group",
  className,
  children,
  ...rest
}: ForbiddenSpacingProps &
  DataAttrs &
  Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "className" | "color"> & {
    className?: string | undefined;
    gap?: CouplingLevel | undefined;
    inset?: CouplingLevel | undefined;
  }) {
  return (
    <fieldset
      {...rest}
      className={cx("demo-vars", className)}
      data-component="Fieldset"
      data-kind="surface"
      data-inset={inset}
      data-coupling={gap}
    >
      {children}
    </fieldset>
  );
}

function Badge({
  as = "span",
  className,
  children,
  ...rest
}: CommonProps &
  Omit<HTMLAttributes<HTMLElement>, "className" | "color"> & {
    as?: "span" | "div";
  }) {
  const Tag = as as ElementType;
  return (
    <Tag
      {...rest}
      className={cx("badge", className)}
      data-component="Badge"
      data-kind="surface"
      data-inset="4/8"
    >
      {children}
    </Tag>
  );
}

function Chip({
  as = "span",
  className,
  children,
  ...rest
}: CommonProps &
  Omit<HTMLAttributes<HTMLElement>, "className" | "color"> & {
    as?: "span" | "button" | "div";
  }) {
  const Tag = as as ElementType;
  return (
    <Tag {...rest} className={className} data-component="Chip" data-kind="surface" data-inset="4/8">
      {children}
    </Tag>
  );
}

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  children,
  gap = "group",
  ...rest
}: {
  label: string;
  value?: T;
  options?: ReadonlyArray<SegmentedOption<T>>;
  onChange?: (value: T) => void;
  className?: string;
  children?: ReactNode;
  gap?: CouplingLevel;
} & DataAttrs &
  Omit<HTMLAttributes<HTMLDivElement>, "className" | "color" | "children">) {
  return (
    <div
      {...rest}
      className={cx("segmented", className)}
      data-component="Segmented"
      data-kind="content"
      data-layout="row"
      data-coupling={gap}
      role="tablist"
      aria-label={label}
    >
      {children ??
        options?.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={value === option.value}
            onClick={() => onChange?.(option.value)}
          >
            {option.label}
          </button>
        ))}
    </div>
  );
}

function Switch({
  label,
  checked,
  onChange,
  className,
  disabled,
  gap,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
  gap?: CouplingLevel;
}) {
  return (
    <label
      className={cx("toggle", className)}
      data-component="Switch"
      data-kind="content"
      {...(gap ? { "data-coupling": gap } : {})}
    >
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

function Slider({
  className,
  ...rest
}: ForbiddenSpacingProps &
  DataAttrs &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "color" | "type" | "size"> & {
    className?: string | undefined;
    ref?: Ref<HTMLInputElement>;
  }) {
  return (
    <input
      {...rest}
      type="range"
      className={className}
      data-component="Slider"
      data-kind="content"
    />
  );
}

function Caption({
  as = "p",
  salience = "supporting",
  className,
  children,
  ...rest
}: CommonProps &
  Omit<HTMLAttributes<HTMLElement>, "className" | "color"> & {
    as?: string;
    salience?: "secondary" | "supporting" | "metadata";
  }) {
  const Tag = as as ElementType;
  return (
    <Tag
      {...rest}
      className={cx("demo-note", className)}
      data-component="Caption"
      data-kind="content"
      data-salience={salience}
    >
      {children}
    </Tag>
  );
}

function Measurement({
  label,
  value,
  salience = "secondary",
  className,
  children,
  ...rest
}: CommonProps &
  Omit<HTMLAttributes<HTMLParagraphElement>, "className" | "color"> & {
    label?: string;
    value?: string;
    salience?: "secondary" | "supporting" | "metadata";
  }) {
  return (
    <p
      {...rest}
      className={cx("demo-measure", className)}
      data-component="Measurement"
      data-kind="content"
      data-salience={salience}
    >
      {children ?? (label && value ? `${label}：${value}` : children)}
    </p>
  );
}

export const Layout = { DemoRoot, Stack, Row, Grid };
export const Inset = { Pad };
export const Surface = { Preview, Card, Button, PrimaryButton, Field, Fieldset, Badge, Chip };
export const Content = { Segmented, Switch, Slider, Caption, Measurement };

export type { CouplingLevel, CSSProperties, LabelHTMLAttributes };
