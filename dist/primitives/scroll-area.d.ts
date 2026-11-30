import type { ReactNode } from "react";
export interface ScrollAreaProps {
    maxHeight?: number | string | undefined;
    className?: string | undefined;
    "aria-label"?: string | undefined;
    children: ReactNode;
}
export declare function ScrollArea({ maxHeight, className, "aria-label": label, children }: ScrollAreaProps): ReactNode;
