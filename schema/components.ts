import type { CouplingLevel } from "./crap";

export const COMPONENT_KINDS = ["layout", "inset", "surface", "content"] as const;
export type ComponentKind = (typeof COMPONENT_KINDS)[number];

export type InsetRole =
  | CouplingLevel
  | "page-gutter"
  | "sticky-block"
  | "scroll-end"
  | "marker-gutter"
  | "marker-gutter-compact"
  | "rail"
  | "8/16"
  | "0/16"
  | "4/8"
  | "4/0"
  | "4"
  | "4/16"
  | "0"
  | "preview";

export type InsetContract =
  | { readonly on: "none" }
  | { readonly on: "root"; readonly role: InsetRole }
  | {
      readonly on: "regions";
      readonly regions: Readonly<Record<string, InsetRole | "none">>;
    };

export type GapContract = "caller" | "none" | CouplingLevel;

export type ComponentContract = {
  readonly kind: ComponentKind;
  readonly inset: InsetContract;
  readonly gap: GapContract;
};

export type ForbiddenCallerProps = {
  style?: never;
  class?: never;
  className?: never;
  "data-inset"?: never;
  "data-coupling"?: never;
};

/** Demo kit call sites may pass non-spacing style (filter, width). Spacing keys are CI-forbidden. */
export type DemoForbiddenCallerProps = {
  class?: never;
  className?: never;
  "data-inset"?: never;
  "data-coupling"?: never;
};

export const COMPONENTS = {
  // Layout: gap only (or Divider with none), no padding
  Stack: { kind: "layout", inset: { on: "none" }, gap: "caller" },
  Row: { kind: "layout", inset: { on: "none" }, gap: "caller" },
  Grid: { kind: "layout", inset: { on: "none" }, gap: "caller" },
  Divider: { kind: "layout", inset: { on: "none" }, gap: "none" },

  // Inset: declared layout padding
  Page: { kind: "inset", inset: { on: "root", role: "page-gutter" }, gap: "caller" },
  StickyBar: { kind: "inset", inset: { on: "root", role: "sticky-block" }, gap: "caller" },
  ScrollRow: { kind: "inset", inset: { on: "root", role: "scroll-end" }, gap: "caller" },
  List: { kind: "inset", inset: { on: "root", role: "marker-gutter" }, gap: "caller" },
  Rail: { kind: "inset", inset: { on: "root", role: "rail" }, gap: "none" },

  // Surface: four-sided border or distinct background, controls, badges, tap-target links
  ThemeCard: { kind: "surface", inset: { on: "root", role: "group" }, gap: "pair" },
  RefGroup: {
    kind: "surface",
    inset: { on: "regions", regions: { summary: "8/16", body: "group" } },
    gap: "none",
  },
  Callout: { kind: "surface", inset: { on: "root", role: "group" }, gap: "pair" },
  PagerCard: { kind: "surface", inset: { on: "root", role: "group" }, gap: "atom" },
  ActionButton: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  SearchInput: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  ChipLink: { kind: "surface", inset: { on: "root", role: "0/16" }, gap: "none" },
  Badge: { kind: "surface", inset: { on: "root", role: "4/8" }, gap: "none" },

  // Content: borderless text groups, internal gap only, no padding
  ThemeHeader: { kind: "content", inset: { on: "none" }, gap: "pair" },
  DemoSection: { kind: "content", inset: { on: "none" }, gap: "group" },
  TermEntry: { kind: "content", inset: { on: "none" }, gap: "atom" },
  MechanismBlock: { kind: "content", inset: { on: "none" }, gap: "pair" },
  GuardrailEntry: { kind: "content", inset: { on: "none" }, gap: "pair" },
} as const satisfies Record<string, ComponentContract>;

export type ComponentName = keyof typeof COMPONENTS;

export const COMPONENT_NAMES = Object.keys(COMPONENTS) as ComponentName[];

/** Demo kit SSOT. Call sites use Layout.* / Inset.* / Surface.* / Content.*. */
export const DEMO_COMPONENTS = {
  DemoRoot: { kind: "layout", inset: { on: "none" }, gap: "cluster" },
  Stack: { kind: "layout", inset: { on: "none" }, gap: "caller" },
  Row: { kind: "layout", inset: { on: "none" }, gap: "caller" },
  Grid: { kind: "layout", inset: { on: "none" }, gap: "caller" },

  Pad: { kind: "inset", inset: { on: "root", role: "group" }, gap: "caller" },

  Preview: { kind: "surface", inset: { on: "root", role: "preview" }, gap: "caller" },
  Button: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  PrimaryButton: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  Field: { kind: "surface", inset: { on: "root", role: "group" }, gap: "caller" },
  Input: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  Badge: { kind: "surface", inset: { on: "root", role: "4/8" }, gap: "none" },

  Segmented: { kind: "content", inset: { on: "none" }, gap: "group" },
  Switch: { kind: "content", inset: { on: "none" }, gap: "pair" },
  Slider: { kind: "content", inset: { on: "none" }, gap: "pair" },
  Caption: { kind: "content", inset: { on: "none" }, gap: "none" },
  Measurement: { kind: "content", inset: { on: "none" }, gap: "none" },
} as const satisfies Record<string, ComponentContract>;

export type DemoComponentName = keyof typeof DEMO_COMPONENTS;

export const DEMO_COMPONENT_NAMES = Object.keys(DEMO_COMPONENTS) as DemoComponentName[];

export const KIND_NAMESPACE: Record<ComponentKind, "Layout" | "Inset" | "Surface" | "Content"> = {
  layout: "Layout",
  inset: "Inset",
  surface: "Surface",
  content: "Content",
};

export const NAMESPACE_KIND: Readonly<Record<string, ComponentKind>> = {
  Layout: "layout",
  Inset: "inset",
  Surface: "surface",
  Content: "content",
};

export function isComponentName(value: string): value is ComponentName {
  return Object.hasOwn(COMPONENTS, value);
}

export function isDemoComponentName(value: string): value is DemoComponentName {
  return Object.hasOwn(DEMO_COMPONENTS, value);
}

export function isComponentKind(value: string): value is ComponentKind {
  return (COMPONENT_KINDS as readonly string[]).includes(value);
}

export const PREVIEW_FRAME_CLASSES = [
  "preview-frame",
  "preview-card",
  "plan-card",
  "phone-frame",
  "activity-list",
  "a11y-panel",
  "uxwriting-panel",
  "chart-preview",
  "search-preview",
  "kb-focus-stage",
  "kb-undo-stage",
  "gov-stage",
  "card-demo-stage",
  "optical-align-stage",
  "nested-radius-stage",
  "layered-shadow-stage",
  "icon-nav-stage",
  "imagery-media-stage",
  "ia-ooui-stage",
  "btn-save-stage",
  "field-demo-panel",
  "sel-demo-panel",
  "phone-map",
  "dark-elevation-stage",
] as const;
