import type { ReactNode } from "react";
export interface Fact {
    label: ReactNode;
    value: ReactNode;
    action?: ReactNode;
}
export interface FactsProps {
    items: readonly Fact[];
    className?: string | undefined;
}
export declare function Facts({ items, className }: FactsProps): ReactNode;
