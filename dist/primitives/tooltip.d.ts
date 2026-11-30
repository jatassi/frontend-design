import { type ReactElement, type ReactNode } from "react";
type TooltipSide = "top" | "right" | "bottom" | "left";
export interface TooltipProps {
    content: ReactNode;
    side?: TooltipSide | undefined;
    disabled?: boolean | undefined;
    children: ReactElement;
}
export declare function Tooltip({ content, side, disabled, children }: TooltipProps): ReactNode;
export {};
