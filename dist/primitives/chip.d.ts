import type { ReactNode } from "react";
import type { Status } from "./status-mark";
export interface ChipProps {
    status?: Exclude<Status, "wait"> | undefined;
    dot?: boolean | undefined;
    variant?: "chip" | "count" | undefined;
    children: ReactNode;
}
export declare function Chip({ status, dot, variant, children }: ChipProps): ReactNode;
export declare function Kbd({ children }: {
    children: ReactNode;
}): ReactNode;
