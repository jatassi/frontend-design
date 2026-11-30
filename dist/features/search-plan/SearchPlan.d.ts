import { type ReactNode } from "react";
import type { PlanView } from "./types";
export interface SearchPlanProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    plan: PlanView | null;
    onGrab: (ids: readonly string[]) => void;
}
export declare function SearchPlan({ open, onOpenChange, plan, onGrab }: SearchPlanProps): ReactNode;
