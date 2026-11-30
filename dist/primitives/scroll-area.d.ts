import type { ReactNode } from "react";
export interface ScrollAreaProps {
    maxHeight?: number | string;
    className?: string;
    "aria-label"?: string;
    children: ReactNode;
}
export declare function ScrollArea({ maxHeight, className, "aria-label": label, children }: ScrollAreaProps): ReactNode;
