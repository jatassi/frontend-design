import type { ReactNode } from "react";
import type { ArtworkId } from "../../artwork/types";
export type SegmentState = "done" | "current" | "ahead" | "skip" | "failed";
export interface Segment {
    stop: string;
    state: SegmentState;
    progress: number;
    waiting: boolean;
    tip: string;
}
export type JourneyTone = "run" | "wait" | "failed" | "done";
export interface JourneyFailure {
    cause: string;
    window: string;
    release: string;
    indexer: string;
    blocklisted: boolean;
}
export interface JourneyView {
    key: string;
    title: string;
    art: ArtworkId | null;
    facts: string;
    track: readonly Segment[];
    tone: JourneyTone;
    step: string;
    line: string;
    brief: string;
    node: string | null;
    failure: JourneyFailure | null;
}
export interface JourneyCopy {
    searchAgain: string;
    blocklist: string;
    blocklisted: string;
    source: (release: ReactNode, indexer: string) => ReactNode;
    confirm: {
        title: string;
        body: (release: ReactNode, indexer: string) => ReactNode;
        cancel: string;
    };
}
