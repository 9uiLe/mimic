import ActivityListDemo from "../../../content/themes/01-visual-hierarchy/demos/ActivityListDemo";
import PlanCardDemo from "../../../content/themes/01-visual-hierarchy/demos/PlanCardDemo";
import PlacementDemo from "../../../content/themes/09-mobile-touch-thumb-zone/demos/PlacementDemo";
import ThumbZoneDemo from "../../../content/themes/09-mobile-touch-thumb-zone/demos/ThumbZoneDemo";
import DynamicTypeDemo from "../../../content/themes/17-accessibility/demos/DynamicTypeDemo";
import PlatformCompareDemo from "../../../content/themes/18-multi-platform/demos/PlatformCompareDemo";
import ConstraintCardDemo from "../../../content/themes/37-constraint-layout-responsive/demos/ConstraintCardDemo";

const DEMOS = {
  "plan-card": PlanCardDemo,
  "activity-list": ActivityListDemo,
  "thumb-heatmap": ThumbZoneDemo,
  placement: PlacementDemo,
  "dynamic-type": DynamicTypeDemo,
  "platform-compare": PlatformCompareDemo,
  "constraint-card": ConstraintCardDemo,
} as const;

export default function DemoHost({ demoId }: { demoId: keyof typeof DEMOS }) {
  const Demo = DEMOS[demoId];
  return <Demo />;
}
