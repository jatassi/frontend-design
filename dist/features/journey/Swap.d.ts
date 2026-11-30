import { type ReactNode } from "react";
export interface SwapProps {
    swapKey: string;
    className?: string | undefined;
    children: ReactNode;
}
export declare function Swap({ swapKey, className, children }: SwapProps): ReactNode;
