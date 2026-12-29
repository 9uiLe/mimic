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
    <div
      className="demo"
      data-demo-id="spacing-scale"
      data-demo-state="after"
      data-theme="03-spacing-layout-grid"
    >
      <div className="preview-frame" data-preview-frame="" data-coupling="group">
        <div className="spacing-scale-ruler" data-coupling="pair">
          {STEPS.map((step) => (
            <button
              key={step.name}
              type="button"
              className="spacing-scale-row"
              aria-pressed={active === step.name}
              onClick={() => setActive(step.name)}
            >
              <span className="spacing-scale-label">
                {step.name} {step.px}
              </span>
              <span
                className="spacing-scale-bar"
                style={{ width: `${step.px * 4}px` }}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
