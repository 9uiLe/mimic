import { z } from "zod";
import { THEME_ID_PATTERN } from "./ids";

const nonEmpty = z.string().trim().min(1);

export const glossaryTermSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  ja: nonEmpty,
  en: nonEmpty,
  definition: nonEmpty,
  relatedIds: z.array(z.string().regex(/^[a-z0-9-]+$/)),
  themeIds: z.array(z.string().regex(THEME_ID_PATTERN)).min(1),
});

export const glossarySchema = z.array(glossaryTermSchema).min(1);

export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;
