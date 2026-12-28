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
  | "0/8"
  | "4/8";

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
  DemoCard: {
    kind: "surface",
    inset: { on: "regions", regions: { header: "group", demo: "none" } },
    gap: "none",
  },
  RefGroup: {
    kind: "surface",
    inset: { on: "regions", regions: { summary: "8/16", body: "group" } },
    gap: "none",
  },
  Callout: { kind: "surface", inset: { on: "root", role: "group" }, gap: "pair" },
  PlatformOverview: { kind: "surface", inset: { on: "root", role: "group" }, gap: "pair" },
  PagerCard: { kind: "surface", inset: { on: "root", role: "group" }, gap: "atom" },
  LanePanel: { kind: "surface", inset: { on: "root", role: "group" }, gap: "pair" },
  LaneBlock: { kind: "surface", inset: { on: "root", role: "pair" }, gap: "pair" },
  CodeBlock: { kind: "surface", inset: { on: "root", role: "group" }, gap: "none" },
  ActionButton: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  SearchInput: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  ChipLink: { kind: "surface", inset: { on: "root", role: "0/16" }, gap: "none" },
  TapLink: { kind: "surface", inset: { on: "root", role: "0/8" }, gap: "none" },
  Badge: { kind: "surface", inset: { on: "root", role: "4/8" }, gap: "none" },

  // Content: borderless text groups, internal gap only, no padding
  ThemeHeader: { kind: "content", inset: { on: "none" }, gap: "pair" },
  TermEntry: { kind: "content", inset: { on: "none" }, gap: "atom" },
  MechanismBlock: { kind: "content", inset: { on: "none" }, gap: "pair" },
  GuardrailEntry: { kind: "content", inset: { on: "none" }, gap: "pair" },
  LaneNotes: { kind: "content", inset: { on: "none" }, gap: "pair" },
} as const satisfies Record<string, ComponentContract>;

export type ComponentName = keyof typeof COMPONENTS;

export const COMPONENT_NAMES = Object.keys(COMPONENTS) as ComponentName[];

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

export function isComponentKind(value: string): value is ComponentKind {
  return (COMPONENT_KINDS as readonly string[]).includes(value);
}
