import type { ArtworkId } from "../../artwork/types";
export type CellStatus = "failed" | "missing" | "downloading" | "importing" | "converting" | "upgradable" | "unreleased" | "met";
export interface StripCell {
    key: string;
    code: string;
    title?: string | undefined;
    status: CellStatus;
    word: string;
    progress?: number | undefined;
    monitored: boolean;
}
export type StripGroup = readonly StripCell[];
export type ChipTone = "bad" | "run" | "info" | "ok";
export interface WorkChip {
    label: string;
    tone?: ChipTone | undefined;
}
type PosterTone = "failed" | "downloading" | "importing" | "converting" | "missing" | "complete";
export interface PosterView {
    id: string;
    title: string;
    year: number;
    art: ArtworkId | null;
    tone: PosterTone;
    met: number;
    progress: number | null;
    line: string | null;
    label: string;
}
export interface HeroView {
    title: string;
    facts: string;
    overview: string;
    art: ArtworkId | null;
    failed: boolean;
    chips: readonly WorkChip[];
}
export interface EpisodeRow {
    key: string;
    code: string;
    title: string;
    airs: string;
    status: CellStatus;
    word: string;
    progress?: number | undefined;
    monitored: boolean;
}
export interface SeasonView<Row extends EpisodeRow = EpisodeRow> {
    number: number;
    label: string;
    count: string;
    tally: string;
    monitored: boolean;
    cells: StripGroup;
    rows: readonly Row[];
}
export {};
