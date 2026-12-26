import type { ComponentType } from "react";

type DemoModule = { default: ComponentType };

const demoModules = import.meta.glob<DemoModule>("../../../content/themes/*/demos/*.tsx", {
  eager: false,
});

export function demoModuleKey(themeSlug: string, demoFile: string): string | undefined {
  const suffix = `/themes/${themeSlug}/${demoFile}`;
  return Object.keys(demoModules).find((path) => path.endsWith(suffix));
}

export function loadDemo(themeSlug: string, demoFile: string): Promise<DemoModule> {
  const key = demoModuleKey(themeSlug, demoFile);
  const loader = key ? demoModules[key] : undefined;
  if (!loader) {
    return Promise.reject(new Error(`Unknown demo ${themeSlug}/${demoFile}`));
  }
  return loader();
}

export function listDemoModuleKeys(): string[] {
  return Object.keys(demoModules).sort();
}
