import { z } from "zod";
import { PHASE_COUNT, THEME_COUNT } from "./ids";
import { catalogThemeMetaSchema, catalogThemeSchema } from "./theme";

const nonEmpty = z.string().trim().min(1);

export const phaseSchema = z.object({
  id: z.number().int().min(1).max(PHASE_COUNT),
  title: nonEmpty,
  summary: nonEmpty,
});

const curriculumHubSchema = z.object({
  title: nonEmpty,
  summary: nonEmpty,
  audience: nonEmpty,
  pillars: z.array(nonEmpty).length(4),
});

export const curriculumCatalogSchema = z.object({
  hub: curriculumHubSchema,
  phases: z.array(phaseSchema).length(PHASE_COUNT),
  themes: z.array(catalogThemeMetaSchema).length(THEME_COUNT),
});

export const curriculumSchema = z.object({
  hub: curriculumHubSchema,
  phases: z.array(phaseSchema).length(PHASE_COUNT),
  themes: z.array(catalogThemeSchema).length(THEME_COUNT),
});

export type CurriculumCatalog = z.infer<typeof curriculumCatalogSchema>;
export type Curriculum = z.infer<typeof curriculumSchema>;
