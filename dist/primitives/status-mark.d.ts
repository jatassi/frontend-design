import type { ReactNode } from "react";
export type Status = "ok" | "bad" | "run" | "warn" | "info" | "wait";
export interface StatusMarkProps {
    status: Status;
    shape?: "mark" | "dot" | undefined;
    size?: number | undefined;
    label?: string | undefined;
}
export declare function StatusMark({ status, shape, size, label }: StatusMarkProps): ReactNode;
