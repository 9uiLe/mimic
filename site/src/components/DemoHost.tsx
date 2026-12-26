import { lazy, Suspense, useMemo } from "react";
import { loadDemo } from "../lib/demo-registry";

export default function DemoHost({ themeSlug, demoFile }: { themeSlug: string; demoFile: string }) {
  const Demo = useMemo(
    () =>
      lazy(async () => {
        const module = await loadDemo(themeSlug, demoFile);
        if (!module.default) {
          throw new Error(`${themeSlug}/${demoFile} must default-export a demo component`);
        }
        return module;
      }),
    [themeSlug, demoFile],
  );

  return (
    <Suspense fallback={null}>
      <Demo />
    </Suspense>
  );
}
