import type { InputHTMLAttributes, ReactNode } from "react";
import type { ForbiddenCallerProps } from "../../schema/components";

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
}: ForbiddenCallerProps & {
  label: string;
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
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
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          onClick={() => onChange(option.value)}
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
  ...rest
}: ForbiddenCallerProps &
  DataAttrs & {
    label: ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
    hook?: string;
  }) {
  return (
    <label
      {...rest}
      className={hook ? `toggle ${hook}` : "toggle"}
      data-component="Switch"
      data-kind="content"
      data-layout="row"
      data-coupling="pair"
    >
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

export function Slider({
  label,
  hook,
  ...rest
}: ForbiddenCallerProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "style" | "type"> & {
    label?: ReactNode;
    hook?: string;
  }) {
  const input = <input {...rest} type="range" />;
  if (label === undefined) {
    return (
      <span
        className={hook ? `demo-slider ${hook}` : "demo-slider"}
        data-component="Slider"
        data-kind="content"
      >
        {input}
      </span>
    );
  }
  return (
    <label
      className={hook ? `demo-slider ${hook}` : "demo-slider"}
      data-component="Slider"
      data-kind="content"
      data-layout="row"
      data-coupling="pair"
    >
      <span data-salience="secondary">{label}</span>
      {input}
    </label>
  );
}

export function Caption({
  children,
  salience = "supporting",
  hook,
  ...rest
}: ForbiddenCallerProps &
  DataAttrs & {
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
      data-salience={salience}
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
  ...rest
}: ForbiddenCallerProps &
  DataAttrs & {
    label?: ReactNode;
    value?: ReactNode;
    children?: ReactNode;
    hook?: string;
  }) {
  return (
    <p
      {...rest}
      className={hook ? `demo-measure ${hook}` : "demo-measure"}
      data-component="Measurement"
      data-kind="content"
      data-salience="secondary"
    >
      {children ?? (
        <>
          {label}：{value}
        </>
      )}
    </p>
  );
}
