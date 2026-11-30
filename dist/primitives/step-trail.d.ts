import { type ReactNode } from "react";
export type StepStatus = "done" | "running" | "failed" | "waiting";
export interface Step {
    id: string;
    label: ReactNode;
    status: StepStatus;
    meta?: ReactNode;
    detail?: ReactNode;
}
export declare function StepTrail({ steps, className }: {
    steps: readonly Step[];
    className?: string | undefined;
}): ReactNode;
