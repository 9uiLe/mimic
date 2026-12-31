import type { ForbiddenCallerProps } from "../../schema/components";
import type { CouplingLevel } from "../../schema/crap";

export type { CouplingLevel, ForbiddenCallerProps };

export type DemoInsetRole = CouplingLevel | "8/16" | "0/16" | "4/8" | "preview";

export type DemoRootProps = ForbiddenCallerProps & {
  demoId: string;
  state: string;
  theme?: string;
  gap?: CouplingLevel;
  children?: React.ReactNode;
} & Record<`data-${string}`, string | number | boolean | undefined>;

export type LayoutProps = ForbiddenCallerProps & {
  as?: "div" | "section" | "article" | "form" | "ul" | "ol" | "fieldset" | "nav";
  gap: CouplingLevel;
  id?: string;
  role?: string;
  "aria-label"?: string;
  children?: React.ReactNode;
} & Record<`data-${string}`, string | number | boolean | undefined>;
