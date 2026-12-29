import { useState } from "react";

const STEPS = [
  { name: "xs", px: 4 },
  { name: "sm", px: 8 },
  { name: "md", px: 16 },
  { name: "lg", px: 24 },
  { name: "xl", px: 32 },
] as const;

export default function SpacingScaleDemo() {
  const [active, setActive] = useState<(typeof STEPS)[number]["name"]>("md");

  return (
    <div className="demo" data-demo-id="spacing-scale" data-demo-state="after">
      <div className="preview-card" data-coupling="group" data-inset="group">
        {STEPS.map((step) => (
          <button
            key={step.name}
            type="button"
            className="cta-flat"
            aria-pressed={active === step.name}
            onClick={() => setActive(step.name)}
          >
            {step.name} {step.px}
            <span
              className="swatch"
              style={{
                width: `${step.px * 2}px`,
                height: "0.75rem",
                background: "var(--color-ink)",
              }}
            />
          </button>
        ))}
      </div>
      <p className="demo-note" data-salience="secondary">
        xs 4、sm 8、md 16、lg 24、xl 32 の5段階です。バーの長さは値に比例します。いま選んでいるのは{" "}
        {active} です。
      </p>
    </div>
  );
}
