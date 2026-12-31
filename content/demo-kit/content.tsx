import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import type { DemoForbiddenCallerProps } from "../../schema/components";

type DataAttrs = Record<`data-${string}`, string | number | boolean | undefined>;

export type SegmentedOption<T extends string> = {
  value: T;
  label: ReactNode;
};

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  children,
}: DemoForbiddenCallerProps & {
  label: string;
  value?: T;
  options?: ReadonlyArray<SegmentedOption<T>>;
  onChange?: (value: T) => void;
  children?: ReactNode;
}) {
  return (
    <div
      className="segmented"
      data-component="Segmented"
      data-kind="content"
      data-layout="row"
      data-coupling="group"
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

export function Switch({
  label,
  checked,
  onChange,
  hook,
  children,
  ...rest
}: DemoForbiddenCallerProps &
  DataAttrs & {
    label?: ReactNode;
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    hook?: string;
    children?: ReactNode;
  }) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: children may supply the nested input
    <label
      {...rest}
      className={hook ? `toggle ${hook}` : "toggle"}
      data-component="Switch"
      data-kind="content"
      data-layout="row"
      data-coupling="pair"
    >
      {children ? (
        children
      ) : (
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          onChange={(event) => onChange?.(event.target.checked)}
        />
      )}
      {children ? null : label}
    </label>
  );
}

export function Slider({
  label,
  hook,
  ...rest
}: DemoForbiddenCallerProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "style" | "type"> & {
    label?: ReactNode;
    hook?: string;
    salience?: "secondary" | "supporting" | "metadata";
  }) {
  const { salience, ...inputRest } = rest;
  if (label === undefined) {
    return (
      <input
        {...inputRest}
        type="range"
        className={hook}
        data-component="Slider"
        data-kind="content"
        {...(salience ? { "data-salience": salience } : {})}
      />
    );
  }
  return (
    <label
      className={hook ? `demo-slider ${hook}` : "demo-slider"}
      data-component="Slider"
      data-kind="content"
      {...(salience ? { "data-salience": salience } : {})}
    >
      {label}
      <input {...inputRest} type="range" />
    </label>
  );
}

export function Caption({
  children,
  salience,
  hook,
  ...rest
}: DemoForbiddenCallerProps &
  Omit<HTMLAttributes<HTMLParagraphElement>, "className"> & {
    children?: ReactNode;
    salience?: "secondary" | "supporting" | "metadata";
    hook?: string;
  }) {
  return (
    <p
      {...rest}
      className={hook ? `demo-note ${hook}` : "demo-note"}
      data-component="Caption"
      data-kind="content"
      {...(salience ? { "data-salience": salience } : {})}
    >
      {children}
    </p>
  );
}

export function Measurement({
  label,
  value,
  children,
  hook,
  salience,
  ...rest
}: DemoForbiddenCallerProps &
  DataAttrs & {
    label?: ReactNode;
    value?: ReactNode;
    children?: ReactNode;
    hook?: string;
    salience?: "secondary" | "supporting" | "metadata";
  }) {
  return (
    <p
      {...rest}
      className={hook ? `demo-measure ${hook}` : "demo-measure"}
      data-component="Measurement"
      data-kind="content"
      {...(salience ? { "data-salience": salience } : {})}
    >
      {children ?? (
        <>
          {label}：{value}
        </>
      )}
    </p>
  );
}
