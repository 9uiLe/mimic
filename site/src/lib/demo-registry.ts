import type { ComponentType } from "react";
import type { CompleteTheme } from "../../../schema/theme";

type ThemeModule = { theme: CompleteTheme };
type DemoModule = { default: ComponentType };

const themeModules = import.meta.glob<ThemeModule>("../../../content/themes/*/theme.ts", {
  eager: true,
});
const demoModules = import.meta.glob<DemoModule>("../../../content/themes/*/demos/*.tsx", {
  eager: true,
});

function slugFromPath(path: string): string {
  const match = path.match(/\/themes\/([^/]+)\//);
  if (!match?.[1]) {
    throw new Error(`Cannot read theme slug from ${path}`);
  }
  return match[1];
}

function buildDemoRegistry(): Record<string, ComponentType> {
  const registry: Record<string, ComponentType> = {};
  const themeEntries = Object.entries(themeModules).sort(([a], [b]) => a.localeCompare(b));

  for (const [themePath, themeModule] of themeEntries) {
    const slug = slugFromPath(themePath);
    if (!themeModule.theme) {
      throw new Error(`${themePath} must export const theme`);
    }
    if (themeModule.theme.slug !== slug) {
      throw new Error(`${themePath} slug ${themeModule.theme.slug} must match directory ${slug}`);
    }
    for (const demo of themeModule.theme.demos) {
      const expected = `/themes/${slug}/${demo.file}`;
      const match = Object.entries(demoModules).find(([demoPath]) => demoPath.endsWith(expected));
      if (!match) {
        throw new Error(`Missing demo module for ${slug} ${demo.id} (${demo.file})`);
      }
      const Demo = match[1].default;
      if (!Demo) {
        throw new Error(`${match[0]} must default-export a demo component`);
      }
      if (registry[demo.id]) {
        throw new Error(`Duplicate demo id ${demo.id}`);
      }
      registry[demo.id] = Demo;
    }
  }

  const declared = new Set(
    themeEntries.flatMap(([, themeModule]) => themeModule.theme.demos.map((demo) => demo.id)),
  );
  for (const demoPath of Object.keys(demoModules)) {
    const slug = slugFromPath(demoPath);
    const theme = themeEntries.find(([themePath]) => slugFromPath(themePath) === slug)?.[1].theme;
    if (!theme) {
      throw new Error(`Demo ${demoPath} has no matching theme.ts`);
    }
    const file = demoPath.slice(demoPath.indexOf("/demos/") + 1);
    if (!theme.demos.some((demo) => demo.file === file || demoPath.endsWith(`/${demo.file}`))) {
      throw new Error(`Demo ${demoPath} is not declared in ${slug}/theme.ts`);
    }
  }
  if (declared.size !== Object.keys(registry).length) {
    throw new Error("Auto-discovered demos must match theme demo declarations");
  }
  return registry;
}

export const DEMOS = buildDemoRegistry();
