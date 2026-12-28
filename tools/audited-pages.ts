import { loadCompleteThemes } from "./load-content";

export async function auditedPages(): Promise<string[]> {
  const themes = await loadCompleteThemes();
  return [
    "./",
    ...themes.map((theme) => `./themes/${theme.slug}/`),
    "./guardrails/",
    "./glossary/",
  ];
}

export async function auditedThemePages(): Promise<string[]> {
  const themes = await loadCompleteThemes();
  return themes.map((theme) => `./themes/${theme.slug}/`);
}
