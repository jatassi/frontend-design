import type { ReactNode } from "react";
import type { Status } from "./status-mark";
export interface ChipProps {
    status?: Exclude<Status, "wait">;
    dot?: boolean;
    variant?: "chip" | "count";
    children: ReactNode;
}
export declare function Chip({ status, dot, variant, children }: ChipProps): ReactNode;
export declare function Kbd({ children }: {
    children: ReactNode;
}): ReactNode;
