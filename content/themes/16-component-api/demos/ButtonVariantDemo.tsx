import { useState } from "react";

type DemoMode = "before" | "after";
type BtnRole = "primary" | "secondary" | "destructive";
type BtnSize = "sm" | "md";

export default function ButtonVariantDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [isLarge, setIsLarge] = useState(true);
  const [isOutline, setIsOutline] = useState(true);
  const [isRed, setIsRed] = useState(true);
  const [isFilled, setIsFilled] = useState(true);
  const [role, setRole] = useState<BtnRole>("primary");
  const [size, setSize] = useState<BtnSize>("md");

  const isAfter = mode === "after";
  const hasConflict = isOutline && isFilled;

  return (
    <div className="demo" data-demo-id="button-variant" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="ボタン API の切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（Boolean爆発）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（Variant制約）
        </button>
      </div>

      {!isAfter ? (
        <div
          className="preview-card"
          data-coupling="pair"
          data-inset="group"
          data-spacing-exempt="before-demo"
        >
          <p className="text-danger" data-salience="supporting">
            Before: Boolean フラグ爆発（2^4 = 16通り・矛盾状態が発生）
          </p>
          <fieldset className="demo-vars" data-coupling="pair" data-inset="group">
            <legend data-salience="secondary">Props シミュレータ</legend>
            <BoolToggle label="isLarge" value={isLarge} onChange={setIsLarge} />
            <BoolToggle label="isOutline" value={isOutline} onChange={setIsOutline} />
            <BoolToggle label="isFilled" value={isFilled} onChange={setIsFilled} />
            <BoolToggle label="isRed" value={isRed} onChange={setIsRed} />
          </fieldset>
          <div className="a11y-panel" data-coupling="pair" data-inset="group">
            <button
              type="button"
              className={[
                isFilled ? (isRed ? "danger-soft" : "cta-primary") : "cta-flat",
                isOutline ? "cta-secondary" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              data-typography-exempt="before-demo"
              style={
                isLarge
                  ? { minHeight: "48px", fontSize: "var(--type-body-1-size)" }
                  : { minHeight: "36px", fontSize: "var(--type-body-2-size)" }
              }
            >
              ボタンの描画結果
            </button>
            {hasConflict ? (
              <p className="text-danger" data-salience="supporting">
                矛盾状態：isOutline=true と isFilled=true が同時ON！デザイン仕様に存在しない「謎のボタン」が量産されます。
              </p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="preview-card" data-coupling="pair" data-inset="group">
          <p className="text-success" data-salience="supporting">
            After: 制約された意味論的バリアント（role × size）
          </p>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="role"
          >
            {(
              [
                ["primary", "primary"],
                ["secondary", "secondary"],
                ["destructive", "destructive"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={role === value}
                onClick={() => setRole(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="size"
          >
            {(
              [
                ["sm", "size: sm"],
                ["md", "size: md"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={size === value}
                onClick={() => setSize(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="a11y-panel" data-coupling="pair" data-inset="group">
            <VariantButton role={role} size={size} />
            <p className="text-success" data-salience="supporting">
              許可された 3×2 = 6パターンのみ表現可能。誰が書いてもデザインシステムから逸脱できません。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function BoolToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="toggle" data-coupling="atom">
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

function VariantButton({ role, size }: { role: BtnRole; size: BtnSize }) {
  const className =
    role === "primary" ? "cta-primary" : role === "destructive" ? "danger-soft" : "cta-secondary";
  const label =
    role === "primary"
      ? "保存する（Primary）"
      : role === "secondary"
        ? "キャンセル（Secondary）"
        : "削除する（Destructive）";

  return (
    <button
      type="button"
      className={className}
      data-salience="primary"
      style={size === "sm" ? { minHeight: "36px", padding: "var(--space-8) var(--space-16)" } : undefined}
    >
      {label}
    </button>
  );
}