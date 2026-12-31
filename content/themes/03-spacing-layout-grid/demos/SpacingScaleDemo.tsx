import { useState } from "react";
import { Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="spacing-scale"
      state="after"
      theme="03-spacing-layout-grid"
    >
      <Surface.Preview gap="group">
        <Layout.Stack gap="pair" hook="spacing-scale-ruler">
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
        </Layout.Stack>
      </Surface.Preview>
    </Layout.DemoRoot>
  );
}
