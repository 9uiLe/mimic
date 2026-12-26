import { lazy, Suspense } from "react";
import { loadDemo } from "../lib/demo-registry";

const demoComponents = new Map<string, ReturnType<typeof lazy>>();

function demoComponent(themeSlug: string, demoFile: string) {
  const key = `${themeSlug}:${demoFile}`;
  const cached = demoComponents.get(key);
  if (cached) return cached;
  const Demo = lazy(async () => {
    const module = await loadDemo(themeSlug, demoFile);
    if (!module.default) {
      throw new Error(`${themeSlug}/${demoFile} must default-export a demo component`);
    }
    return module;
  });
  demoComponents.set(key, Demo);
  return Demo;
}

export default function DemoHost({ themeSlug, demoFile }: { themeSlug: string; demoFile: string }) {
  const Demo = demoComponent(themeSlug, demoFile);

  return (
    <Suspense fallback={null}>
      <Demo />
    </Suspense>
  );
}
