import type { ReactNode } from "react";
export interface MeterProps {
    value: number;
    max: number;
    label: ReactNode;
    reading?: ReactNode;
    warnAt?: number | undefined;
    tone?: "ink" | "warn" | "bad" | undefined;
}
export declare function Meter({ value, max, label, reading, warnAt, tone }: MeterProps): ReactNode;
