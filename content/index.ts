import { catalog, completeCatalog, hub, phases } from "./curriculum.ts";
import { glossary } from "./glossary/terms.ts";
import { rules } from "./guardrails/rules.ts";
import { platformPage as androidPage } from "./platforms/android.ts";
import { platformPage as iosPage } from "./platforms/ios.ts";
import { platformPage as webDesktopPage } from "./platforms/web-desktop.ts";
import { platformPage as webMobilePage } from "./platforms/web-mobile.ts";
import { citations } from "./sources/citations.ts";
import { platforms } from "./taxonomy.ts";
import { theme as theme01 } from "./themes/01-visual-hierarchy/theme.ts";
import { theme as theme09 } from "./themes/09-mobile-touch-thumb-zone/theme.ts";
import { theme as theme17 } from "./themes/17-accessibility/theme.ts";
import { theme as theme18 } from "./themes/18-multi-platform/theme.ts";
import { theme as theme37 } from "./themes/37-constraint-layout-responsive/theme.ts";

export const completeThemes = [theme01, theme09, theme17, theme18, theme37];

export const platformPages = {
  "web-desktop": webDesktopPage,
  "web-mobile": webMobilePage,
  ios: iosPage,
  android: androidPage,
};

export { catalog, citations, completeCatalog, glossary, hub, phases, platforms, rules };

export function completeThemeBySlug(slug: string) {
  return completeThemes.find((theme) => theme.slug === slug);
}

export function glossaryById(id: string) {
  return glossary.find((term) => term.id === id);
}

export function citationById(id: string) {
  return citations.find((item) => item.id === id);
}
