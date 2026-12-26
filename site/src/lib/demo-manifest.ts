import type { CompleteTheme } from "../../../schema/theme";

type ThemeModule = { theme: CompleteTheme };

const themeModules = import.meta.glob<ThemeModule>("../../../content/themes/*/theme.ts", {
  eager: true,
});
const demoModules = import.meta.glob("../../../content/themes/*/demos/*.tsx", {
  eager: false,
});

function slugFromPath(path: string): string {
  const match = path.match(/\/themes\/([^/]+)\//);
  if (!match?.[1]) {
    throw new Error(`Cannot read theme slug from ${path}`);
  }
  return match[1];
}

export function assertDemoManifest(): void {
  const themeEntries = Object.entries(themeModules).sort(([a], [b]) => a.localeCompare(b));
  const declared = new Set<string>();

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
      const match = Object.keys(demoModules).find((demoPath) => demoPath.endsWith(expected));
      if (!match) {
        throw new Error(`Missing demo module for ${slug} ${demo.id} (${demo.file})`);
      }
      if (declared.has(demo.id)) {
        throw new Error(`Duplicate demo id ${demo.id}`);
      }
      declared.add(demo.id);
    }
  }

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
}
