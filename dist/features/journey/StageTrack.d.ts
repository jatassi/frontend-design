import type { ReactNode } from "react";
import type { Segment } from "./types";
export interface StageTrackProps {
    segments: readonly Segment[];
}
export declare function StageTrack({ segments }: StageTrackProps): ReactNode;
