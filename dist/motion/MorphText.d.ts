import { type ReactNode } from "react";
export interface MorphTextProps {
    children: string;
    className?: string | undefined;
}
export declare function MorphText({ children: text, className }: MorphTextProps): ReactNode;
