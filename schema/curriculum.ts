import { z } from "zod";
import { PHASE_COUNT, THEME_COUNT } from "./ids";
import { catalogThemeSchema } from "./theme";

const nonEmpty = z.string().trim().min(1);

export const phaseSchema = z.object({
  id: z.number().int().min(1).max(PHASE_COUNT),
  title: nonEmpty,
  summary: nonEmpty,
});

export const curriculumSchema = z.object({
  hub: z.object({
    title: nonEmpty,
    summary: nonEmpty,
    audience: nonEmpty,
    pillars: z.array(nonEmpty).length(4),
  }),
  phases: z.array(phaseSchema).length(PHASE_COUNT),
  themes: z.array(catalogThemeSchema).length(THEME_COUNT),
});

export type Curriculum = z.infer<typeof curriculumSchema>;
