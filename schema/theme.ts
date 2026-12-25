import { z } from "zod";
import { AUTOFIX, DETECTABILITY, LANE_ROLES, PLATFORM_IDS } from "./ids";

const nonEmpty = z.string().trim().min(1);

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

export const completeThemeSchema = z.object({
  id: z.string().regex(/^\d{2}$/),
  slug: z.string().regex(/^\d{2}-[a-z0-9-]+$/),
  status: z.literal("complete"),
  phase: z.number().int().min(1).max(9),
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
  relatedThemeIds: z.array(z.string().regex(/^\d{2}$/)).min(1),
  sourceIds: z.array(nonEmpty).min(2),
});

export const queuedThemeSchema = z.object({
  id: z.string().regex(/^\d{2}$/),
  slug: z.string().regex(/^\d{2}-[a-z0-9-]+$/),
  status: z.literal("queued"),
  phase: z.number().int().min(1).max(9),
  title: z.object({
    ja: nonEmpty,
    en: nonEmpty,
  }),
  summary: nonEmpty,
});

export const catalogThemeSchema = z.discriminatedUnion("status", [
  completeThemeSchema.pick({
    id: true,
    slug: true,
    status: true,
    phase: true,
    title: true,
    summary: true,
  }),
  queuedThemeSchema,
]);

export type CompleteTheme = z.infer<typeof completeThemeSchema>;
export type QueuedTheme = z.infer<typeof queuedThemeSchema>;
export type Lane = z.infer<typeof laneSchema>;
export type PlatformEngineering = z.infer<typeof platformEngineeringSchema>;
