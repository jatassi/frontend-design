import { type ReactNode } from "react";
export interface TermProps {
    /** What the term means, in a sentence. */
    definition: string;
    /** The term as it reads, such as its word or a chip with its word. */
    children: ReactNode;
    className?: string | undefined;
}
/**
 * A word that opens what it means. The word underlines with a dotted line
 * and is one button, which opens the definition in a float on hover, on
 * keyboard focus, on tap and on Enter, and carries it as its description.
 */
export declare function Term({ definition, children, className }: TermProps): ReactNode;
