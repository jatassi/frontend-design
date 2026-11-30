import { type ReactNode } from "react";
type Tone = "ink" | "warn" | "bad";
export interface ProgressProps {
    value: number | null;
    max?: number;
    label?: ReactNode;
    reading?: ReactNode;
    tone?: Tone;
    glide?: number;
    "aria-label"?: string;
}
export declare function Progress({ value, max, label, reading, tone, glide, "aria-label": aria }: ProgressProps): ReactNode;
export {};
