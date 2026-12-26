import { z } from "zod";
import {
  AUTOFIX,
  CATEGORY_IDS,
  DETECTABILITY,
  isThemeId,
  LANE_ROLES,
  PLATFORM_IDS,
  requiresDesignEngineering,
  THEME_COUNT,
  THEME_SLUG_PATTERN,
} from "./ids";

const nonEmpty = z.string().trim().min(1);

export const themeIdSchema = z.string().refine(isThemeId, {
  message: `Theme id must be a two-digit id between 01 and ${String(THEME_COUNT).padStart(2, "0")}.`,
});
export const categoryIdSchema = z.enum(CATEGORY_IDS);
export const platformIdSchema = z.enum(PLATFORM_IDS);
export const detectabilitySchema = z.enum(DETECTABILITY);
export const autofixSchema = z.enum(AUTOFIX);

export const citationSchema = z.object({
  sourceId: nonEmpty,
  note: nonEmpty.optional(),
});

export const codeExampleSchema = z.object({
  language: z.enum(["html", "css", "javascript", "typescript", "swift", "kotlin", "xml"]),
  title: nonEmpty,
  source: nonEmpty,
});

export const appliesLaneSchema = z.object({
  status: z.literal("applies"),
  role: z.enum(LANE_ROLES),
  principles: z.array(nonEmpty).min(1),
  constraints: z.array(nonEmpty).min(1),
  interactions: z.array(nonEmpty).min(1),
  detectionNotes: nonEmpty,
  sourceIds: z.array(nonEmpty).min(1),
});

export const notApplicableLaneSchema = z.object({
  status: z.literal("not-applicable"),
  reason: nonEmpty.min(24),
});

export const laneSchema = z.discriminatedUnion("status", [
  appliesLaneSchema,
  notApplicableLaneSchema,
]);

export const demoRefSchema = z.object({
  id: nonEmpty,
  title: nonEmpty,
  caption: nonEmpty,
  file: nonEmpty,
  hasBeforeAfter: z.literal(true),
  keyboardOperable: z.literal(true),
  respectsReducedMotion: z.literal(true),
});

export const engineeringCheckSchema = z.object({
  target: nonEmpty,
  detect: detectabilitySchema,
  autofix: autofixSchema,
  tools: z.array(nonEmpty).min(1),
  notes: nonEmpty,
});

export const platformEngineeringSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("applies"),
    detect: detectabilitySchema,
    autofix: autofixSchema,
    tools: z.array(nonEmpty).min(1),
    impossibleReason: nonEmpty,
    guardrails: z.array(nonEmpty).min(1),
    codeExample: codeExampleSchema,
  }),
  z.object({
    status: z.literal("not-applicable"),
    reason: nonEmpty.min(24),
  }),
]);

export const designEngineeringLaneSchema = z.object({
  notes: nonEmpty,
  formula: nonEmpty.optional(),
  codeExample: codeExampleSchema.optional(),
});

export const designEngineeringSchema = z.object({
  verdict: nonEmpty,
  summary: nonEmpty,
  formalizableShare: z.number().min(0).max(1).optional(),
  definitions: z
    .array(
      z.object({
        term: nonEmpty,
        meaning: nonEmpty,
      }),
    )
    .min(1),
  codeExample: codeExampleSchema.extend({
    language: z.literal("typescript"),
  }),
  boundary: z.object({
    computable: z.array(nonEmpty).min(1),
    tunable: z.array(nonEmpty).optional(),
    humanJudgment: z.array(nonEmpty).min(1),
  }),
  lanes: z
    .object({
      "web-desktop": designEngineeringLaneSchema.optional(),
      "web-mobile": designEngineeringLaneSchema.optional(),
      ios: designEngineeringLaneSchema.optional(),
      android: designEngineeringLaneSchema.optional(),
    })
    .optional(),
});

export const completeThemeObjectSchema = z.object({
  id: themeIdSchema,
  slug: z.string().regex(THEME_SLUG_PATTERN),
  status: z.literal("complete"),
  category: categoryIdSchema,
  title: z.object({
    ja: nonEmpty,
    en: nonEmpty,
  }),
  summary: nonEmpty,
  tldr: z.object({
    lead: nonEmpty,
    body: nonEmpty,
  }),
  sharedPrinciples: z.array(nonEmpty).min(1),
  termIds: z.array(nonEmpty).min(3),
  demos: z.array(demoRefSchema).min(1),
  mechanism: z.object({
    problem: nonEmpty,
    cognitiveOrStructural: nonEmpty,
    whyItSolves: nonEmpty,
    practicalPrinciples: nonEmpty,
  }),
  engineering: z.object({
    conclusion: nonEmpty,
    detectability: detectabilitySchema,
    autofix: autofixSchema,
    checks: z.array(engineeringCheckSchema).min(3),
    rootCauses: z.array(nonEmpty).min(2),
    realisticApproach: nonEmpty,
  }),
  platformEngineering: z.object({
    "web-desktop": platformEngineeringSchema,
    "web-mobile": platformEngineeringSchema,
    ios: platformEngineeringSchema,
    android: platformEngineeringSchema,
  }),
  lanes: z.object({
    "web-desktop": laneSchema,
    "web-mobile": laneSchema,
    ios: laneSchema,
    android: laneSchema,
  }),
  checklist: z.array(nonEmpty).min(3),
  relatedThemeIds: z.array(themeIdSchema).min(1),
  sourceIds: z.array(nonEmpty).min(2),
  designEngineering: designEngineeringSchema.optional(),
});

export const completeThemeSchema = completeThemeObjectSchema.superRefine((theme, ctx) => {
  if (requiresDesignEngineering(theme.id) && !theme.designEngineering) {
    ctx.addIssue({
      code: "custom",
      path: ["designEngineering"],
      message: `Theme ${theme.id} must include designEngineering.`,
    });
  }
});

export const plannedThemeSchema = z.object({
  id: themeIdSchema,
  slug: z.string().regex(THEME_SLUG_PATTERN),
  status: z.literal("planned"),
  category: categoryIdSchema,
  title: z.object({
    ja: nonEmpty,
    en: nonEmpty,
  }),
  summary: nonEmpty,
});

export const catalogThemeMetaSchema = z.object({
  id: themeIdSchema,
  slug: z.string().regex(THEME_SLUG_PATTERN),
  category: categoryIdSchema,
  title: z.object({
    ja: nonEmpty,
    en: nonEmpty,
  }),
  summary: nonEmpty,
});

export const catalogThemeSchema = z.discriminatedUnion("status", [
  completeThemeObjectSchema.pick({
    id: true,
    slug: true,
    status: true,
    category: true,
    title: true,
    summary: true,
  }),
  plannedThemeSchema,
]);

export type CompleteTheme = z.infer<typeof completeThemeObjectSchema>;
export type PlannedTheme = z.infer<typeof plannedThemeSchema>;
export type CatalogThemeMeta = z.infer<typeof catalogThemeMetaSchema>;
export type Lane = z.infer<typeof laneSchema>;
export type PlatformEngineering = z.infer<typeof platformEngineeringSchema>;
export type DesignEngineering = z.infer<typeof designEngineeringSchema>;
