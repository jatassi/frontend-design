import { type ReactNode } from "react";
import type { PlanView, SearchPlanCopy } from "./types";
export interface SearchPlanProps {
    copy: SearchPlanCopy;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    plan: PlanView | null;
    onGrab: (ids: readonly string[]) => void;
}
export declare function SearchPlan({ copy, open, onOpenChange, plan, onGrab }: SearchPlanProps): ReactNode;
