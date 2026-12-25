import { z } from "zod";
import { catalogThemeSchema } from "./theme";

const nonEmpty = z.string().trim().min(1);

export const phaseSchema = z.object({
  id: z.number().int().min(1).max(9),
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
  phases: z.array(phaseSchema).length(9),
  themes: z.array(catalogThemeSchema).length(38),
});

export type Curriculum = z.infer<typeof curriculumSchema>;
