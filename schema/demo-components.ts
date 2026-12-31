import type { ComponentContract, ComponentKind, GapContract, InsetRole } from "./components";
import type { CouplingLevel } from "./crap";

export const DEMO_PREVIEW_INSET_PX = 20;

export type DemoInsetRole = InsetRole | "preview" | "caller";

export type DemoComponentContract = {
  readonly kind: ComponentKind;
  readonly inset: ComponentContract["inset"] | { readonly on: "caller" };
  readonly gap: GapContract;
};

export const DEMO_COMPONENTS = {
  DemoRoot: { kind: "layout", inset: { on: "none" }, gap: "section" },
  Stack: { kind: "layout", inset: { on: "none" }, gap: "caller" },
  Row: { kind: "layout", inset: { on: "none" }, gap: "caller" },
  Grid: { kind: "layout", inset: { on: "none" }, gap: "caller" },

  Pad: { kind: "inset", inset: { on: "caller" }, gap: "caller" },

  Preview: { kind: "surface", inset: { on: "root", role: "preview" }, gap: "caller" },
  Card: { kind: "surface", inset: { on: "caller" }, gap: "caller" },
  Button: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  PrimaryButton: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  Field: { kind: "surface", inset: { on: "root", role: "8/16" }, gap: "none" },
  Fieldset: { kind: "surface", inset: { on: "root", role: "group" }, gap: "caller" },
  Badge: { kind: "surface", inset: { on: "root", role: "4/8" }, gap: "none" },
  Chip: { kind: "surface", inset: { on: "root", role: "4/8" }, gap: "none" },

  Segmented: { kind: "content", inset: { on: "none" }, gap: "caller" },
  Switch: { kind: "content", inset: { on: "none" }, gap: "caller" },
  Slider: { kind: "content", inset: { on: "none" }, gap: "none" },
  Caption: { kind: "content", inset: { on: "none" }, gap: "none" },
  Measurement: { kind: "content", inset: { on: "none" }, gap: "none" },
} as const satisfies Record<string, DemoComponentContract>;

export type DemoComponentName = keyof typeof DEMO_COMPONENTS;

export const DEMO_COMPONENT_NAMES = Object.keys(DEMO_COMPONENTS) as DemoComponentName[];

export const DEMO_KIND_NAMESPACE: Record<
  ComponentKind,
  "Layout" | "Inset" | "Surface" | "Content"
> = {
  layout: "Layout",
  inset: "Inset",
  surface: "Surface",
  content: "Content",
};

export function isDemoComponentName(value: string): value is DemoComponentName {
  return Object.hasOwn(DEMO_COMPONENTS, value);
}

export type DemoCoupling = CouplingLevel;
