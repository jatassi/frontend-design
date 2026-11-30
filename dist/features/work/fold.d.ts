import type { CellStatus, StripCell } from "./types";
export interface Segment {
    key: string;
    cells: readonly StripCell[];
    status: CellStatus;
    monitored: boolean;
}
export declare const foldOver = 24;
export declare function fold(cells: readonly StripCell[]): Segment[];
