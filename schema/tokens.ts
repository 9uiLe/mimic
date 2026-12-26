import { z } from "zod";

export const TYPE_ROLES = ["h1", "h2", "body-1", "body-2"] as const;
export type TypeRole = (typeof TYPE_ROLES)[number];

export const TYPE_PARTS = ["size", "leading", "weight", "tracking"] as const;
export type TypePart = (typeof TYPE_PARTS)[number];

export const TYPE_ROLE_SPECS = {
  h1: { sizePx: 24, leading: 1.25, weight: 700, tracking: "-0.02em" },
  h2: { sizePx: 18, leading: 1.35, weight: 600, tracking: "-0.01em" },
  "body-1": { sizePx: 15, leading: 1.65, weight: 400, tracking: "0em" },
  "body-2": { sizePx: 12, leading: 1.5, weight: 400, tracking: "0.01em" },
} as const;

export const MEASURE_BODY_EM = 40;
export const MEASURE_BODY_MAX_EM = 42;
export const MEASURE_BODY_PX = 600;
export const MIN_TYPE_SIZE_PX = 12;
export const BODY1_LEADING_MIN = 1.6;
export const BODY1_LEADING_MAX = 1.85;
export const ALLOWED_SPACING_PX = [4, 8, 16, 24, 32] as const;
export const INK_DELTA_L_MIN = 0.08;
export const WCAG_AA_NORMAL = 4.5;

const SAFE_CSS_VALUE = /^(?:oklch\([^)]+\)|-?\d+(?:\.\d+)?(?:px|em|rem)?|[A-Za-z][A-Za-z0-9 -]*)$/;

const tokenLeaf = z.object({
  $type: z.string().min(1),
  $value: z.union([z.string(), z.number(), z.array(z.string())]),
});

const colorLeaf = tokenLeaf.extend({
  $type: z.literal("color"),
  $value: z.string().regex(/^oklch\(/),
});

const typeRoleSchema = z.object({
  size: tokenLeaf.extend({ $value: z.string().regex(/^\d+px$/) }),
  leading: tokenLeaf.extend({ $value: z.number() }),
  weight: tokenLeaf.extend({ $value: z.number() }),
  tracking: tokenLeaf.extend({ $value: z.string().regex(/^-?\d+(?:\.\d+)?em$/) }),
});

export const tokensSchema = z
  .object({
    $schema: z.string().optional(),
    color: z.object({
      bg: colorLeaf,
      "bg-elevated": colorLeaf,
      "bg-subtle": colorLeaf,
      ink: colorLeaf,
      "ink-secondary": colorLeaf,
      "ink-tertiary": colorLeaf,
      line: colorLeaf,
      "line-strong": colorLeaf,
      accent: colorLeaf,
      "accent-soft": colorLeaf,
      "on-accent": colorLeaf,
      success: colorLeaf,
      warning: colorLeaf,
      danger: colorLeaf,
      "danger-soft": colorLeaf,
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
    for (let i = 0; i < sizes.length - 1; i += 1) {
      if (!((sizes[i] ?? 0) > (sizes[i + 1] ?? 0))) {
        ctx.addIssue({
          code: "custom",
          message: "type sizes must keep h1 > h2 > body-1 > body-2",
        });
      }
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
    const secondaryL = oklchLightness(tokens.color["ink-secondary"].$value);
    const tertiaryL = oklchLightness(tokens.color["ink-tertiary"].$value);
    if (secondaryL === null || tertiaryL === null) {
      ctx.addIssue({ code: "custom", message: "ink-secondary and ink-tertiary must be oklch()" });
    } else if (Math.abs(tertiaryL - secondaryL) < INK_DELTA_L_MIN) {
      ctx.addIssue({
        code: "custom",
        message: `ink-secondary and ink-tertiary must differ by at least ΔL ${INK_DELTA_L_MIN}`,
      });
    }
    const surfaces = [
      tokens.color.bg.$value,
      tokens.color["bg-elevated"].$value,
      tokens.color["bg-subtle"].$value,
    ];
    for (const ink of [tokens.color["ink-secondary"].$value, tokens.color["ink-tertiary"].$value]) {
      for (const surface of surfaces) {
        const ratio = contrastRatio(ink, surface);
        if (ratio !== null && ratio + 0.05 < WCAG_AA_NORMAL) {
          ctx.addIssue({
            code: "custom",
            message: `${ink} contrast ${ratio.toFixed(2)} < ${WCAG_AA_NORMAL} against ${surface}`,
          });
        }
      }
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

export function oklchLightness(value: string): number | null {
  const match = /^oklch\(\s*([0-9.]+)/.exec(value);
  if (!match?.[1]) return null;
  return Number(match[1]);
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

function contrastRatio(foreground: string, background: string): number | null {
  const fg = oklchToSrgb(foreground);
  const bg = oklchToSrgb(background);
  if (!fg || !bg) return null;
  const lighter = Math.max(relativeLuminance(fg), relativeLuminance(bg));
  const darker = Math.min(relativeLuminance(fg), relativeLuminance(bg));
  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(rgb: [number, number, number]): number {
  const channel = (value: number) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
}

function oklchToSrgb(value: string): [number, number, number] | null {
  const match = /^oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)\s*\)$/.exec(value);
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const L = Number(match[1]);
  const C = Number(match[2]);
  const h = Number(match[3]);
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const b2 = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  const encode = (u: number) => {
    const x = Math.max(0, Math.min(1, u));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  };
  return [encode(r), encode(g), encode(b2)];
}
