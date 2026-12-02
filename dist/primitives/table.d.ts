import type { HTMLAttributes, ReactNode, Ref } from "react";
export type SortDirection = "ascending" | "descending";
export interface TableSort {
    column: string;
    direction: SortDirection;
}
export interface TableColumn<Row> {
    id: string;
    header: ReactNode;
    cell: (row: Row) => ReactNode;
    width?: string | undefined;
    align?: "start" | "end" | undefined;
    compare?: ((a: Row, b: Row) => number) | undefined;
}
export type TableColumns<Row> = readonly [TableColumn<Row>, ...TableColumn<Row>[]];
/** A row whose `cell(row)` isn't null shows it in one cell from column `from` to the last column. */
export interface TableSpan<Row> {
    from: string;
    cell: (row: Row) => ReactNode | null;
}
export interface TableSelection<Row> {
    selected: ReadonlySet<string>;
    onSelectedChange: (next: ReadonlySet<string>) => void;
    rowLabel: (row: Row) => string;
    allLabel: string;
    all?: readonly string[] | undefined;
}
export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
    ref?: Ref<HTMLTableRowElement> | undefined;
    [data: `data-${string}`]: string | undefined;
};
/** A virtual body is `height` pixels tall and holds a window of `count` rows. The table announces `count`; give each row its `aria-rowindex` through `rowProps`, counting the header row as 1. */
export type TableLayout = {
    kind: "rows";
} | {
    kind: "subgrid";
} | {
    kind: "virtual";
    height: number;
    count: number;
};
export interface TableProps<Row> {
    label: string;
    columns: TableColumns<Row>;
    rows: readonly Row[];
    rowKey: (row: Row) => string;
    sort?: TableSort | null | undefined;
    onSortChange?: ((sort: TableSort) => void) | undefined;
    selection?: TableSelection<Row> | undefined;
    layout?: TableLayout | undefined;
    rowProps?: ((row: Row, index: number) => TableRowProps) | undefined;
    bodyRef?: Ref<HTMLTableSectionElement> | undefined;
    span?: TableSpan<Row> | undefined;
    className?: string | undefined;
}
export declare function tableTracks<Row>(columns: TableColumns<Row>, selectable?: boolean): string;
export declare function sortRows<Row>(rows: readonly Row[], columns: TableColumns<Row>, sort: TableSort | null | undefined): readonly Row[];
export declare function Table<Row>({ label, columns, rows, rowKey, sort, onSortChange, selection, layout, rowProps, bodyRef, span, className }: TableProps<Row>): ReactNode;
