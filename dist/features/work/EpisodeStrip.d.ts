import { type ReactNode } from "react";
import type { StripCell, StripGroup } from "./types";
export interface EpisodeStripProps {
    groups: readonly StripGroup[];
    label: string;
    copy: StripCopy;
    className?: string | undefined;
}
export interface StripCopy {
    range: (first: StripCell, last: StripCell) => string;
    count: (cells: number, word: string) => string;
}
export declare function EpisodeStrip({ groups, label, copy, className }: EpisodeStripProps): ReactNode;
