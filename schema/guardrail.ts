import { z } from "zod";
import { THEME_ID_PATTERN } from "./ids";
import { autofixSchema, detectabilitySchema, platformIdSchema } from "./theme";

const nonEmpty = z.string().trim().min(1);

export const guardrailRuleSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  themeId: z.string().regex(THEME_ID_PATTERN),
  title: nonEmpty,
  platforms: z.array(platformIdSchema).min(1),
  detect: detectabilitySchema,
  autofix: autofixSchema,
  threshold: z.partialRecord(platformIdSchema, nonEmpty).optional(),
  tools: z.partialRecord(platformIdSchema, z.array(nonEmpty).min(1)),
  rationale: nonEmpty,
  sourceIds: z.array(nonEmpty).min(1),
});

export const guardrailCatalogSchema = z.array(guardrailRuleSchema).min(1);

export type GuardrailRule = z.infer<typeof guardrailRuleSchema>;
