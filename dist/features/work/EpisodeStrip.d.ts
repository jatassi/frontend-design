import { type ReactNode } from "react";
import type { StripGroup } from "./types";
export interface EpisodeStripProps {
    groups: readonly StripGroup[];
    label: string;
    className?: string;
}
export declare function EpisodeStrip({ groups, label, className }: EpisodeStripProps): ReactNode;
