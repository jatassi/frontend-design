import { type ReactNode } from "react";
type Tone = "ink" | "warn" | "bad";
export interface ProgressProps {
    value: number | null;
    max?: number | undefined;
    label?: ReactNode;
    reading?: ReactNode;
    tone?: Tone | undefined;
    glide?: number | undefined;
    "aria-label"?: string | undefined;
}
export declare function Progress({ value, max, label, reading, tone, glide, "aria-label": aria }: ProgressProps): ReactNode;
export {};
