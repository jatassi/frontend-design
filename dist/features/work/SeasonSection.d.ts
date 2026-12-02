import { type CSSProperties, type ReactNode } from "react";
import { type TableColumn } from "../../primitives/table";
import { type StripCopy } from "./EpisodeStrip";
import type { EpisodeRow, SeasonView } from "./types";
export interface SeasonCopy {
    monitor: (season: SeasonView) => string;
    strip: StripCopy;
}
/**
 * Caller content a cell opens in a popover, from a button named `label`.
 * With `hover`, resting the pointer on the button opens it too.
 */
export interface SeasonDetail {
    label: string;
    content: ReactNode;
    hover?: boolean | undefined;
}
export interface SeasonColumn<Row> extends TableColumn<Row> {
    detail?: ((row: Row) => SeasonDetail | null) | undefined;
}
/**
 * Episode rows as a table: an episode column headed `episode`, then
 * `columns`; on a phone, one card per row. A row whose `span(row)` isn't
 * null shows it across every column in place of its cells. `lead(row)`
 * replaces the episode's code, title and date in the first column and the
 * card's head.
 */
export interface SeasonMatrix<Row> {
    episode: string;
    columns: readonly [SeasonColumn<Row>, ...SeasonColumn<Row>[]];
    span?: ((row: Row) => ReactNode | null) | undefined;
    lead?: ((row: Row) => ReactNode) | undefined;
    /** A phone card's accessible name; the row's code and title by default. */
    name?: ((row: Row) => string) | undefined;
}
/**
 * For a virtualiser you run: `view.rows` is a window of `count` rows that
 * starts at row `first`, inside a body `height` pixels tall. `ref` is the
 * body, for measuring where the rows start.
 */
export interface SeasonWindow {
    height: number;
    count: number;
    first: number;
    ref?: ((node: HTMLElement | null) => void) | undefined;
}
export interface SeasonRowProps {
    ref?: ((node: HTMLElement | null) => void) | undefined;
    style?: CSSProperties | undefined;
    [data: `data-${string}`]: string | undefined;
}
export interface SeasonSectionProps<Row extends EpisodeRow = EpisodeRow> {
    view: SeasonView<Row>;
    copy: SeasonCopy;
    defaultOpen?: boolean | undefined;
    open?: boolean | undefined;
    onOpenChange?: ((open: boolean) => void) | undefined;
    onMonitorChange?: ((on: boolean) => void) | undefined;
    /** Your own monitor control, such as a mixed-state `Checkbox`, in place of the built-in switch. */
    monitor?: ReactNode;
    /** Artwork beside the season's name, such as a level's poster. */
    art?: ReactNode;
    actions?: ReactNode;
    matrix?: SeasonMatrix<Row> | undefined;
    rowActions?: ((row: Row) => ReactNode) | undefined;
    virtual?: SeasonWindow | undefined;
    rowProps?: ((row: Row, index: number) => SeasonRowProps) | undefined;
}
export declare function SeasonSection<Row extends EpisodeRow = EpisodeRow>({ view, copy, defaultOpen, open, onOpenChange, onMonitorChange, monitor, art, actions, matrix, rowActions, virtual, rowProps, }: SeasonSectionProps<Row>): ReactNode;
