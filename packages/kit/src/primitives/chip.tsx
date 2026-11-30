import type { ReactNode } from "react";
import type { Status } from "./status-mark";

export interface ChipProps {
  status?: Exclude<Status, "wait"> | undefined;
  dot?: boolean | undefined;
  variant?: "chip" | "count" | undefined;
  children: ReactNode;
}

export function Chip({ status, dot, variant = "chip", children }: ChipProps): ReactNode {
  return (
    <span className="k-chip" data-variant={variant} data-status={status} data-rx="chip">
      {dot ? <span className="k-chip-dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }): ReactNode {
  return <kbd className="k-kbd">{children}</kbd>;
}
