import { z } from "zod";
import { CODE_LANGUAGES, DETECTABILITY, LANE_ROLES, PLATFORM_IDS, THEME_STATUSES } from "./ids.ts";

export const citationSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.string().url(),
  publisher: z.string().min(1),
});

export const glossaryTermSchema = z.object({
  id: z.string().min(1),
  ja: z.string().min(1),
  en: z.string().min(1),
  definition: z.string().min(1),
  related: z.array(z.string()),
  sourceIds: z.array(z.string()).min(1),
});

export const catalogThemeSchema = z.object({
  id: z.string().regex(/^\d{2}$/),
  slug: z.string().regex(/^\d{2}-[a-z0-9-]+$/),
  titleJa: z.string().min(1),
  titleEn: z.string().min(1),
  phase: z.number().int().min(1).max(9),
  status: z.enum(THEME_STATUSES),
  summary: z.string().min(1),
  lanes: z.object({
    shared: z.enum(LANE_ROLES),
    "web-desktop": z.enum(LANE_ROLES),
    "web-mobile": z.enum(LANE_ROLES),
    ios: z.enum(LANE_ROLES),
    android: z.enum(LANE_ROLES),
  }),
});

const applicableLaneSchema = z.object({
  applicability: z.literal("applicable"),
  role: z.enum(["core", "applies"]),
  principles: z.array(z.string().min(1)).min(1),
  constraints: z.array(z.string().min(1)).min(1),
  interactions: z.array(z.string().min(1)).min(1),
  detection: z.object({
    detect: z.enum(DETECTABILITY),
    autofix: z.enum(DETECTABILITY),
    tools: z.array(z.string().min(1)).min(1),
    notes: z.string().min(1),
  }),
  guardrails: z.array(z.string().min(1)).min(1),
  codeExample: z.object({
    language: z.enum(CODE_LANGUAGES),
    title: z.string().min(1),
    code: z.string().min(1),
  }),
});

const notApplicableLaneSchema = z.object({
  applicability: z.literal("not-applicable"),
  role: z.literal("n/a"),
  notApplicableReason: z.string().min(20),
});

export const platformLaneSchema = z.discriminatedUnion("applicability", [
  applicableLaneSchema,
  notApplicableLaneSchema,
]);

export const completeThemeSchema = z.object({
  id: z.string().regex(/^\d{2}$/),
  slug: z.string().regex(/^\d{2}-[a-z0-9-]+$/),
  titleJa: z.string().min(1),
  titleEn: z.string().min(1),
  phase: z.number().int().min(1).max(9),
  status: z.literal("complete"),
  summary: z.string().min(1),
  tldr: z.object({
    lead: z.string().min(1),
    body: z.string().min(1),
  }),
  glossaryIds: z.array(z.string().min(1)).min(3),
  demos: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        description: z.string().min(1),
      }),
    )
    .min(1),
  problem: z.string().min(40),
  mechanism: z.string().min(40),
  whyItWorks: z.string().min(40),
  principles: z.array(z.string().min(1)).min(2),
  engineering: z.object({
    conclusion: z.string().min(20),
    checks: z
      .array(
        z.object({
          target: z.string().min(1),
          detect: z.enum(DETECTABILITY),
          autofix: z.enum(DETECTABILITY),
          means: z.string().min(1),
        }),
      )
      .min(3),
    rootCauses: z.array(z.string().min(20)).min(2),
    solution: z.string().min(40),
  }),
  platforms: z.object({
    "web-desktop": platformLaneSchema,
    "web-mobile": platformLaneSchema,
    ios: platformLaneSchema,
    android: platformLaneSchema,
  }),
  checklist: z.array(z.string().min(1)).min(3),
  relatedThemeIds: z.array(z.string().regex(/^\d{2}$/)).min(1),
  sourceIds: z.array(z.string().min(1)).min(2),
});

export const ruleSchema = z.object({
  id: z.string().min(1),
  themeId: z.string().regex(/^\d{2}$/),
  title: z.string().min(1),
  platforms: z.array(z.enum(PLATFORM_IDS)).min(1),
  detect: z.enum(DETECTABILITY),
  autofix: z.enum(DETECTABILITY),
  rationale: z.string().min(1),
  tools: z.record(z.enum(PLATFORM_IDS), z.array(z.string())),
  guardrail: z.string().min(1),
  sourceIds: z.array(z.string()).min(1),
});

export type Citation = z.infer<typeof citationSchema>;
export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;
export type CatalogTheme = z.infer<typeof catalogThemeSchema>;
export type CompleteTheme = z.infer<typeof completeThemeSchema>;
export type PlatformLane = z.infer<typeof platformLaneSchema>;
export type Rule = z.infer<typeof ruleSchema>;
