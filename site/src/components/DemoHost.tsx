import { DEMOS } from "../lib/demo-registry";

export default function DemoHost({ demoId }: { demoId: string }) {
  const Demo = DEMOS[demoId];
  if (!Demo) {
    throw new Error(`Unknown demo id ${demoId}`);
  }
  return <Demo />;
}
