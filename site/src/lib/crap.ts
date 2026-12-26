import type {
  Archetype,
  AxisContract,
  CouplingLevel,
  LayoutKind,
  Polarity,
  SalienceTier,
} from "../../../schema/crap";

export type CrapAttrs = {
  coupling?: CouplingLevel;
  inset?: CouplingLevel;
  salience?: SalienceTier;
  polarity?: Polarity;
  axis?: AxisContract;
  layout?: LayoutKind;
  archetype?: Archetype;
  slot?: string;
  crapScope?: boolean;
  crapScreen?: boolean;
};

export function crapAttrs(attrs: CrapAttrs): Record<string, string> {
  const result: Record<string, string> = {};
  if (attrs.coupling) result["data-coupling"] = attrs.coupling;
  if (attrs.inset) result["data-inset"] = attrs.inset;
  if (attrs.salience) result["data-salience"] = attrs.salience;
  if (attrs.polarity) result["data-polarity"] = attrs.polarity;
  if (attrs.axis) result["data-axis"] = attrs.axis;
  if (attrs.layout) result["data-layout"] = attrs.layout;
  if (attrs.archetype) result["data-archetype"] = attrs.archetype;
  if (attrs.slot) result["data-slot"] = attrs.slot;
  if (attrs.crapScope) result["data-crap-scope"] = "";
  if (attrs.crapScreen) result["data-crap-screen"] = "";
  return result;
}
