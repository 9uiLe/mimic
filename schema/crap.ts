import { z } from "zod";

export const COUPLING_LEVELS = ["atom", "pair", "group", "cluster", "section"] as const;
export type CouplingLevel = (typeof COUPLING_LEVELS)[number];

export const COUPLING_PX: Record<CouplingLevel, 4 | 8 | 16 | 24 | 32> = {
  atom: 4,
  pair: 8,
  group: 16,
  cluster: 24,
  section: 32,
};

export const INSET_PX: Record<CouplingLevel, 4 | 8 | 16 | 24 | 32> = {
  atom: 4,
  pair: 8,
  group: 16,
  cluster: 24,
  section: 32,
};

export const SALIENCE_TIERS = ["focal", "primary", "secondary", "supporting", "metadata"] as const;
export type SalienceTier = (typeof SALIENCE_TIERS)[number];

export const SALIENCE_RANK: Record<SalienceTier, number> = {
  focal: 5,
  primary: 4,
  secondary: 3,
  supporting: 2,
  metadata: 1,
};

export const POLARITIES = ["neutral", "good", "antipattern", "notApplicable"] as const;
export type Polarity = (typeof POLARITIES)[number];

export const AXIS_CONTRACTS = [
  "reading-spine",
  "twin-comparison",
  "lane-matrix",
  "formula-table",
] as const;
export type AxisContract = (typeof AXIS_CONTRACTS)[number];

export const LAYOUT_KINDS = ["stack", "row", "card-grid", "grid"] as const;
export type LayoutKind = (typeof LAYOUT_KINDS)[number];

export const ARCHETYPES = [
  "LearningHubCard",
  "ThemeHeader",
  "BeforeAfterSpec",
  "TerminologyEntry",
  "PlatformLaneSpec",
  "DesignEngineeringSpec",
  "GuardrailSpec",
] as const;
export type Archetype = (typeof ARCHETYPES)[number];

export const ARCHETYPE_SLOTS: Record<Archetype, readonly string[]> = {
  LearningHubCard: ["status", "title", "summary"],
  ThemeHeader: ["kicker", "title", "summary"],
  BeforeAfterSpec: ["title", "caption", "demo"],
  TerminologyEntry: ["term", "definition"],
  PlatformLaneSpec: ["title", "body"],
  DesignEngineeringSpec: ["conclusion", "checks", "causes", "approach"],
  GuardrailSpec: ["id", "title", "meta", "rationale"],
};

export const couplingLevelSchema = z.enum(COUPLING_LEVELS);
export const salienceTierSchema = z.enum(SALIENCE_TIERS);
export const polaritySchema = z.enum(POLARITIES);
export const axisContractSchema = z.enum(AXIS_CONTRACTS);
export const layoutKindSchema = z.enum(LAYOUT_KINDS);
export const archetypeSchema = z.enum(ARCHETYPES);

export type CrapIssue = { code: string; message: string };

export type LayoutNode = {
  id?: string | undefined;
  tag?: string | undefined;
  coupling?: CouplingLevel | undefined;
  inset?: CouplingLevel | undefined;
  salience?: SalienceTier | undefined;
  polarity?: Polarity | undefined;
  axis?: AxisContract | undefined;
  layout?: LayoutKind | undefined;
  archetype?: Archetype | undefined;
  slot?: string | undefined;
  crapScope?: boolean | undefined;
  crapScreen?: boolean | undefined;
  children?: LayoutNode[] | undefined;
};

export const layoutNodeSchema: z.ZodType<LayoutNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1).optional(),
    tag: z.string().min(1).optional(),
    coupling: couplingLevelSchema.optional(),
    inset: couplingLevelSchema.optional(),
    salience: salienceTierSchema.optional(),
    polarity: polaritySchema.optional(),
    axis: axisContractSchema.optional(),
    layout: layoutKindSchema.optional(),
    archetype: archetypeSchema.optional(),
    slot: z.string().min(1).optional(),
    crapScope: z.boolean().optional(),
    crapScreen: z.boolean().optional(),
    children: z.array(layoutNodeSchema).optional(),
  }),
);

export function couplingPx(level: CouplingLevel): number {
  return COUPLING_PX[level];
}

export function isCouplingLevel(value: string): value is CouplingLevel {
  return (COUPLING_LEVELS as readonly string[]).includes(value);
}

export function isSalienceTier(value: string): value is SalienceTier {
  return (SALIENCE_TIERS as readonly string[]).includes(value);
}

export function isArchetype(value: string): value is Archetype {
  return (ARCHETYPES as readonly string[]).includes(value);
}
