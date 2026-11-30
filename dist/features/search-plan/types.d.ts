export type PlanStatus = "streaming" | "settled" | "grabbing" | "grabbed";
export type IndexerState = "searching" | "found" | "none" | "limit";
export interface PlanIndexer {
    name: string;
    state: IndexerState;
    line: string;
}
export interface PlanRelease {
    id: string;
    title: string;
    quality: string;
    facts: string;
    fills?: string | undefined;
    why?: string | undefined;
    verdict?: string | undefined;
    refused: boolean;
    freeleech: boolean;
}
export interface PlanView {
    id: string;
    title: string;
    status: PlanStatus;
    narration: string;
    indexers: readonly PlanIndexer[];
    plan: string;
    picks: readonly PlanRelease[];
    others: readonly PlanRelease[];
    fold: string;
    button: string;
}
export interface SearchPlanCopy {
    title: string;
    close: string;
    handle: string;
    indexers: string;
    plan: string;
    freeleech: string;
    pick: (release: PlanRelease) => string;
    grab: (count: number) => string;
    picked: (count: number, of: number) => string;
    none: string;
    grabbed: string;
}
