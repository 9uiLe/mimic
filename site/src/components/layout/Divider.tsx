import type { ForbiddenCallerProps } from "../../../../schema/components";

export interface DividerProps extends ForbiddenCallerProps {
  gap?: never;
}

export function Divider(_props: DividerProps) {
  return <hr className="layout-divider" data-component="Divider" data-kind="layout" />;
}
