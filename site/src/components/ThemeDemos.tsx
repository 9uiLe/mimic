import type { ComponentType } from "react";
import ActivityListDemo from "../../../content/themes/01-visual-hierarchy/demos/ActivityListDemo.tsx";
import PlanCardDemo from "../../../content/themes/01-visual-hierarchy/demos/PlanCardDemo.tsx";
import PlacementDemo from "../../../content/themes/09-mobile-touch-thumb-zone/demos/PlacementDemo.tsx";
import ThumbHeatmapDemo from "../../../content/themes/09-mobile-touch-thumb-zone/demos/ThumbHeatmapDemo.tsx";
import TypeScaleDemo from "../../../content/themes/17-accessibility/demos/TypeScaleDemo.tsx";
import PlatformIdiomDemo from "../../../content/themes/18-multi-platform/demos/PlatformIdiomDemo.tsx";
import ConstraintDemo from "../../../content/themes/37-constraint-layout-responsive/demos/ConstraintDemo.tsx";

const registry: Record<string, ComponentType> = {
  "plan-card": PlanCardDemo,
  "activity-list": ActivityListDemo,
  "thumb-heatmap": ThumbHeatmapDemo,
  "thumb-placement": PlacementDemo,
  "a11y-type-scale": TypeScaleDemo,
  "platform-idiom": PlatformIdiomDemo,
  "constraint-viewport": ConstraintDemo,
};

export default function ThemeDemos({
  demos,
}: {
  demos: { id: string; title: string; description: string }[];
}) {
  return (
    <div className="card-grid">
      {demos.map((demo) => {
        const Comp = registry[demo.id];
        return (
          <section key={demo.id} className="card">
            <h3>{demo.title}</h3>
            <p className="muted">{demo.description}</p>
            {Comp ? <Comp /> : <p>デモが見つかりません。</p>}
          </section>
        );
      })}
    </div>
  );
}
