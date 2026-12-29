import type { ReactNode } from "react";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="segmented"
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
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="toggle">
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

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button type={type} className="cta-primary" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

export function PreviewFrame({
  children,
  panel,
}: {
  children: ReactNode;
  panel?: "before" | "after";
}) {
  return (
    <div
      className="preview-frame"
      data-preview-frame=""
      data-demo-panel={panel}
      data-coupling="group"
    >
      {children}
    </div>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="demo-note" data-salience="secondary">
      {children}
    </p>
  );
}

export function Measurement({ label, value }: { label: string; value: string }) {
  return (
    <p className="demo-measure" data-salience="secondary">
      {label}：{value}
    </p>
  );
}
