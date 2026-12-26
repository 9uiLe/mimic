import { PLATFORM_IDS } from "../schema/ids";
import { loadCompleteThemes } from "./load-content";

export async function auditedPages(): Promise<string[]> {
  const themes = await loadCompleteThemes();
  return [
    "./",
    ...themes.map((theme) => `./themes/${theme.slug}/`),
    ...PLATFORM_IDS.map((id) => `./platforms/${id}/`),
    "./guardrails/",
    "./glossary/",
  ];
}

export async function auditedThemePages(): Promise<string[]> {
  const themes = await loadCompleteThemes();
  return themes.map((theme) => `./themes/${theme.slug}/`);
}
