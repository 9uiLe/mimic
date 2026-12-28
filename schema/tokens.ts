import { z } from "zod";

export const TYPE_ROLES = ["h1", "h2", "body-1", "body-2"] as const;
export type TypeRole = (typeof TYPE_ROLES)[number];

export const TYPE_PARTS = ["size", "leading", "weight", "tracking"] as const;
export type TypePart = (typeof TYPE_PARTS)[number];

export const TYPE_ROLE_SPECS = {
  h1: { sizePx: 20, leading: 1.25, weight: 700, tracking: "-0.02em" },
  h2: { sizePx: 16, leading: 1.3, weight: 600, tracking: "-0.01em" },
  "body-1": { sizePx: 13, leading: 1.7, weight: 400, tracking: "0em" },
  "body-2": { sizePx: 13, leading: 1.5, weight: 400, tracking: "0.01em" },
} as const;

/** Isolated demo-stage typography baseline (PR-05) so page typography upgrades never drift demos. */
export const DEMO_TYPE_ROLE_SPECS = {
  h1: { sizePx: 22, leading: 1.3, weight: 700, tracking: "-0.02em" },
  h2: { sizePx: 17, leading: 1.35, weight: 600, tracking: "-0.01em" },
  "body-1": { sizePx: 14, leading: 1.6, weight: 400, tracking: "0em" },
  "body-2": { sizePx: 13, leading: 1.5, weight: 400, tracking: "0.01em" },
} as const;

/** Semibold emphasis derived from the compact roles. Size, leading, and tracking still match a role. */
export const TYPE_EMPHASIS_WEIGHT = 600;
export const TYPE_EMPHASIS_SELECTORS = [
  "strong",
  "b",
  "h3",
  "dt",
  "dt a",
  ".toc li",
  ".toc a",
  ".tldr-callout > h2",
  ".ref-toolbar-label",
] as const;
export const TYPE_EMPHASIS_SELECTOR = TYPE_EMPHASIS_SELECTORS.join(", ");

export const MEASURE_BODY_EM = 40;
export const MEASURE_BODY_MAX_EM = 42;
export const MEASURE_BODY_PX = 520;
export const MIN_TYPE_SIZE_PX = 13;
export const BODY1_LEADING_MIN = 1.6;
export const BODY1_LEADING_MAX = 1.85;
export const ALLOWED_SPACING_PX = [4, 8, 16, 24, 32, 40, 48, 64] as const;
export const INK_DELTA_L_MIN = 0.08;
export const WCAG_AA_NORMAL = 4.5;
export const WCAG_AA_NON_TEXT = 3;
export const CHROMA_MAX = 0.18;

export const COLOR_MODES = ["light", "dark"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

export const COLOR_TOKEN_NAMES = [
  "bg",
  "bg-elevated",
  "bg-subtle",
  "line",
  "line-strong",
  "ink",
  "ink-secondary",
  "ink-tertiary",
  "accent",
  "accent-soft",
  "on-accent",
  "success",
  "warning",
  "danger",
  "danger-soft",
] as const;
export type ColorTokenName = (typeof COLOR_TOKEN_NAMES)[number];

export const TEXT_FOREGROUNDS = [
  "ink",
  "ink-secondary",
  "ink-tertiary",
  "accent",
  "success",
  "warning",
  "danger",
] as const;
export const TEXT_SURFACES = ["bg", "bg-elevated", "bg-subtle"] as const;

const SAFE_CSS_VALUE = /^(?:oklch\([^)]+\)|-?\d+(?:\.\d+)?(?:px|em|rem)?|[A-Za-z][A-Za-z0-9 -]*)$/;
const OKLCH_VALUE = /^oklch\(\s*([0-9]*\.?[0-9]+)\s+([0-9]*\.?[0-9]+)\s+([0-9]*\.?[0-9]+)\s*\)$/;

const tokenLeaf = z.object({
  $type: z.string().min(1),
  $value: z.union([z.string(), z.number(), z.array(z.string())]),
});

const colorLeaf = tokenLeaf.extend({
  $type: z.literal("color"),
  $value: z.string().regex(/^oklch\(/),
});

const colorModeSchema = z.object({
  bg: colorLeaf,
  "bg-elevated": colorLeaf,
  "bg-subtle": colorLeaf,
  line: colorLeaf,
  "line-strong": colorLeaf,
  ink: colorLeaf,
  "ink-secondary": colorLeaf,
  "ink-tertiary": colorLeaf,
  accent: colorLeaf,
  "accent-soft": colorLeaf,
  "on-accent": colorLeaf,
  success: colorLeaf,
  warning: colorLeaf,
  danger: colorLeaf,
  "danger-soft": colorLeaf,
});

const typeRoleSchema = z.object({
  size: tokenLeaf.extend({ $value: z.string().regex(/^\d+px$/) }),
  leading: tokenLeaf.extend({ $value: z.number() }),
  weight: tokenLeaf.extend({ $value: z.number() }),
  tracking: tokenLeaf.extend({ $value: z.string().regex(/^-?\d+(?:\.\d+)?em$/) }),
});

export type ColorModeTokens = z.infer<typeof colorModeSchema>;

export const tokensSchema = z
  .object({
    $schema: z.string().optional(),
    color: z.object({
      light: colorModeSchema,
      dark: colorModeSchema,
    }),
    font: z.object({
      sans: tokenLeaf,
      mono: tokenLeaf,
    }),
    type: z.object({
      h1: typeRoleSchema,
      h2: typeRoleSchema,
      "body-1": typeRoleSchema,
      "body-2": typeRoleSchema,
    }),
    measure: z.object({
      body: tokenLeaf.extend({ $value: z.string().regex(/^\d+(?:\.\d+)?em$/) }),
    }),
    space: z.object({
      "4": tokenLeaf,
      "8": tokenLeaf,
      "16": tokenLeaf,
      "24": tokenLeaf,
      "32": tokenLeaf,
      "40": tokenLeaf,
      "48": tokenLeaf,
      "64": tokenLeaf,
    }),
    radius: z.record(z.string(), tokenLeaf),
    duration: z.object({
      fast: tokenLeaf.extend({ $value: z.string().regex(/^\d+ms$/) }),
      slow: tokenLeaf.extend({ $value: z.string().regex(/^\d+ms$/) }),
    }),
  })
  .superRefine((tokens, ctx) => {
    const sizes: number[] = [];
    for (const role of TYPE_ROLES) {
      const spec = TYPE_ROLE_SPECS[role];
      const node = tokens.type[role];
      if (node.size.$value !== `${spec.sizePx}px`) {
        ctx.addIssue({
          code: "custom",
          message: `type.${role}.size must be ${spec.sizePx}px`,
        });
      }
      if (node.leading.$value !== spec.leading) {
        ctx.addIssue({
          code: "custom",
          message: `type.${role}.leading must be ${spec.leading}`,
        });
      }
      if (node.weight.$value !== spec.weight) {
        ctx.addIssue({
          code: "custom",
          message: `type.${role}.weight must be ${spec.weight}`,
        });
      }
      if (node.tracking.$value !== spec.tracking) {
        ctx.addIssue({
          code: "custom",
          message: `type.${role}.tracking must be ${spec.tracking}`,
        });
      }
      const parsedSize = Number.parseFloat(node.size.$value);
      sizes.push(parsedSize);
      if (!Number.isFinite(parsedSize) || parsedSize < MIN_TYPE_SIZE_PX) {
        ctx.addIssue({
          code: "custom",
          message: `minimum type size must be >= ${MIN_TYPE_SIZE_PX}px`,
        });
      }
    }
    const [h1Size, h2Size, body1Size, body2Size] = sizes;
    if (!((h1Size ?? 0) > (h2Size ?? 0) && (h2Size ?? 0) > (body1Size ?? 0))) {
      ctx.addIssue({
        code: "custom",
        message: "type sizes must keep h1 > h2 > body-1",
      });
    }
    if (!((body1Size ?? 0) >= (body2Size ?? 0))) {
      ctx.addIssue({
        code: "custom",
        message: "type sizes must keep body-1 >= body-2",
      });
    }
    const body1Leading = tokens.type["body-1"].leading.$value;
    if (body1Leading < BODY1_LEADING_MIN || body1Leading > BODY1_LEADING_MAX) {
      ctx.addIssue({
        code: "custom",
        message: `body-1 line-height must be in [${BODY1_LEADING_MIN}, ${BODY1_LEADING_MAX}]`,
      });
    }
    if (tokens.measure.body.$value !== `${MEASURE_BODY_EM}em`) {
      ctx.addIssue({ code: "custom", message: `measure.body must be ${MEASURE_BODY_EM}em` });
    }
    const measureEm = Number.parseFloat(tokens.measure.body.$value);
    if (measureEm > MEASURE_BODY_MAX_EM) {
      ctx.addIssue({
        code: "custom",
        message: `max-measure must be <= ${MEASURE_BODY_MAX_EM}em`,
      });
    }
    for (const px of ALLOWED_SPACING_PX) {
      if (tokens.space[String(px) as "4"].$value !== `${px}px`) {
        ctx.addIssue({ code: "custom", message: `space.${px} must be ${px}px` });
      }
    }
    for (const mode of COLOR_MODES) {
      refineColorMode(mode, tokens.color[mode], ctx);
    }
    visitKeys(tokens, (key) => {
      if (key.startsWith("$")) return;
      if (!/^[a-z0-9-]+$/.test(key)) {
        ctx.addIssue({
          code: "custom",
          message: `token key ${key} must match /^[a-z0-9-]+$/`,
        });
      }
    });
    visitValues(tokens, (value) => {
      if (typeof value === "string" && /[;{}\r\n]|\/\*|\*\//.test(value)) {
        ctx.addIssue({
          code: "custom",
          message: `token value ${value} contains unsafe CSS punctuation`,
        });
      }
      if (typeof value === "string" && value.startsWith("oklch(") && !SAFE_CSS_VALUE.test(value)) {
        ctx.addIssue({ code: "custom", message: `unsafe token value ${value}` });
      }
    });
  });

export type DesignTokens = z.infer<typeof tokensSchema>;

export function parseTokens(raw: unknown): DesignTokens {
  assertTokenKeys(raw);
  return tokensSchema.parse(raw);
}

function refineColorMode(mode: ColorMode, colors: ColorModeTokens, ctx: z.RefinementCtx): void {
  for (const name of COLOR_TOKEN_NAMES) {
    const parsed = parseOklch(colors[name].$value);
    if (!parsed) {
      ctx.addIssue({
        code: "custom",
        message: `${mode}.${name} must be oklch(L C H)`,
      });
      continue;
    }
    if (parsed.c > CHROMA_MAX) {
      ctx.addIssue({
        code: "custom",
        message: `${mode}.${name} chroma ${parsed.c} exceeds ${CHROMA_MAX}`,
      });
    }
  }

  const secondaryL = oklchLightness(colors["ink-secondary"].$value);
  const tertiaryL = oklchLightness(colors["ink-tertiary"].$value);
  if (secondaryL === null || tertiaryL === null) {
    ctx.addIssue({
      code: "custom",
      message: `${mode} ink-secondary and ink-tertiary must be oklch()`,
    });
  } else if (Math.abs(tertiaryL - secondaryL) < INK_DELTA_L_MIN) {
    ctx.addIssue({
      code: "custom",
      message: `${mode} ink-secondary and ink-tertiary must differ by at least ΔL ${INK_DELTA_L_MIN}`,
    });
  }

  for (const foreground of TEXT_FOREGROUNDS) {
    for (const surface of TEXT_SURFACES) {
      requireContrast(
        mode,
        foreground,
        colors[foreground].$value,
        surface,
        colors[surface].$value,
        ctx,
      );
    }
  }
  requireContrast(
    mode,
    "on-accent",
    colors["on-accent"].$value,
    "accent",
    colors.accent.$value,
    ctx,
  );
  requireContrast(
    mode,
    "danger",
    colors.danger.$value,
    "danger-soft",
    colors["danger-soft"].$value,
    ctx,
  );
  requireContrast(
    mode,
    "accent",
    colors.accent.$value,
    "accent-soft",
    colors["accent-soft"].$value,
    ctx,
  );
  requireContrast(mode, "ink", colors.ink.$value, "accent-soft", colors["accent-soft"].$value, ctx);
  requireContrast(mode, "ink", colors.ink.$value, "danger-soft", colors["danger-soft"].$value, ctx);
  requireContrast(
    mode,
    "line-strong",
    colors["line-strong"].$value,
    "bg",
    colors.bg.$value,
    ctx,
    WCAG_AA_NON_TEXT,
  );
  requireContrast(
    mode,
    "line-strong",
    colors["line-strong"].$value,
    "bg-elevated",
    colors["bg-elevated"].$value,
    ctx,
    WCAG_AA_NON_TEXT,
  );
}

function requireContrast(
  mode: ColorMode,
  foregroundName: string,
  foreground: string,
  backgroundName: string,
  background: string,
  ctx: z.RefinementCtx,
  minimum = WCAG_AA_NORMAL,
): void {
  const ratio = contrastRatio(foreground, background);
  if (ratio === null) {
    ctx.addIssue({
      code: "custom",
      message: `${mode} ${foregroundName} / ${backgroundName} contrast could not be computed`,
    });
    return;
  }
  if (ratio < minimum) {
    ctx.addIssue({
      code: "custom",
      message: `${mode} ${foregroundName} contrast ${ratio.toFixed(2)} < ${minimum} against ${backgroundName}`,
    });
  }
}

function assertTokenKeys(node: unknown): void {
  if (Array.isArray(node)) {
    for (const child of node) assertTokenKeys(child);
    return;
  }
  if (!node || typeof node !== "object") return;
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith("$") && !/^[a-z0-9-]+$/.test(key)) {
      throw new Error(`token key ${key} must match /^[a-z0-9-]+$/`);
    }
    assertTokenKeys(child);
  }
}

export function parseOklch(value: string): { l: number; c: number; h: number } | null {
  const match = OKLCH_VALUE.exec(value);
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const l = Number(match[1]);
  const c = Number(match[2]);
  const h = Number(match[3]);
  if (![l, c, h].every(Number.isFinite)) return null;
  if (l < 0 || l > 1 || c < 0 || h < 0 || h > 360) return null;
  return { l, c, h };
}

export function oklchLightness(value: string): number | null {
  return parseOklch(value)?.l ?? null;
}

export function oklchChroma(value: string): number | null {
  return parseOklch(value)?.c ?? null;
}

function visitKeys(node: unknown, visit: (key: string) => void): void {
  if (Array.isArray(node)) {
    for (const child of node) visitKeys(child, visit);
    return;
  }
  if (node && typeof node === "object") {
    for (const [key, child] of Object.entries(node)) {
      visit(key);
      visitKeys(child, visit);
    }
  }
}

function visitValues(node: unknown, visit: (value: unknown) => void): void {
  if (Array.isArray(node)) {
    for (const child of node) visitValues(child, visit);
    return;
  }
  if (node && typeof node === "object") {
    if ("$value" in node) visit((node as { $value: unknown }).$value);
    for (const child of Object.values(node)) visitValues(child, visit);
  }
}

export function contrastRatio(foreground: string, background: string): number | null {
  const fg = oklchToLinearSrgb(foreground);
  const bg = oklchToLinearSrgb(background);
  if (!fg || !bg) return null;
  const lighter = Math.max(relativeLuminance(fg), relativeLuminance(bg));
  const darker = Math.min(relativeLuminance(fg), relativeLuminance(bg));
  return (lighter + 0.05) / (darker + 0.05);
}

export function relativeLuminance(rgb: [number, number, number]): number {
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function oklchToLinearSrgb(value: string): [number, number, number] | null {
  const parsed = parseOklch(value);
  if (!parsed) return null;
  return gamutMapLinearSrgb(parsed.l, parsed.c, parsed.h);
}

function oklchChannelsToLinearSrgb(l: number, c: number, h: number): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    4.0767416621 * l3 - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l3 + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l3 - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function inSrgbGamut(rgb: [number, number, number]): boolean {
  return rgb.every((channel) => channel >= 0 && channel <= 1);
}

function gamutMapLinearSrgb(l: number, c: number, h: number): [number, number, number] {
  const raw = oklchChannelsToLinearSrgb(l, c, h);
  if (inSrgbGamut(raw)) return raw;

  let low = 0;
  let high = c;
  for (let step = 0; step < 24; step += 1) {
    const mid = (low + high) / 2;
    if (inSrgbGamut(oklchChannelsToLinearSrgb(l, mid, h))) low = mid;
    else high = mid;
  }
  const mapped = oklchChannelsToLinearSrgb(l, low, h);
  return [clamp01(mapped[0]), clamp01(mapped[1]), clamp01(mapped[2])];
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
