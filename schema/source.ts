import { z } from "zod";

const nonEmpty = z.string().trim().min(1);

export const sourceSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: nonEmpty,
  publisher: nonEmpty,
  url: z.string().url(),
  accessed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const sourceCatalogSchema = z.array(sourceSchema).min(1);

export type Source = z.infer<typeof sourceSchema>;
