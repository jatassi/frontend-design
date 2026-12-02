import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { Icon } from "../icons";
import { Checkbox } from "./checkbox";
import { cx } from "./cx";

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

export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & { ref?: Ref<HTMLTableRowElement> | undefined; [data: `data-${string}`]: string | undefined };

/** A virtual body is `height` pixels tall and holds a window of `count` rows. The table announces `count`; give each row its `aria-rowindex` through `rowProps`, counting the header row as 1. */
export type TableLayout = { kind: "rows" } | { kind: "subgrid" } | { kind: "virtual"; height: number; count: number };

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

const pickTrack = "36px";

export function tableTracks<Row>(columns: TableColumns<Row>, selectable = false): string {
  return [...(selectable ? [pickTrack] : []), ...columns.map((c) => c.width ?? "minmax(0, 1fr)")].join(" ");
}

export function sortRows<Row>(rows: readonly Row[], columns: TableColumns<Row>, sort: TableSort | null | undefined): readonly Row[] {
  const compare = sort ? columns.find((c) => c.id === sort.column)?.compare : undefined;
  if (!sort || !compare) return rows;
  const sign = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => sign * compare(a, b));
}

const nextSort = (sort: TableSort | null | undefined, column: string): TableSort =>
  sort?.column === column && sort.direction === "ascending" ? { column, direction: "descending" } : { column, direction: "ascending" };

function Header<Row>({ column, sort, onSortChange }: { column: TableColumn<Row>; sort: TableSort | null | undefined; onSortChange: ((sort: TableSort) => void) | undefined }): ReactNode {
  const sorted = sort?.column === column.id ? sort.direction : undefined;
  const sortable = column.compare !== undefined && onSortChange !== undefined;
  return (
    <th className="k-th" role="columnheader" scope="col" data-col={column.id} data-align={column.align} aria-sort={sorted ?? (sortable ? "none" : undefined)}>
      {sortable ? (
        <button type="button" className="k-th-sort" data-sorted={sorted} onClick={() => onSortChange(nextSort(sort, column.id))}>
          {column.header}
          <Icon name={sorted === "descending" ? "chevron-down" : "chevron-up"} size={12} className="k-th-arrow" />
        </button>
      ) : (
        column.header
      )}
    </th>
  );
}

function toggle(set: ReadonlySet<string>, key: string, on: boolean): ReadonlySet<string> {
  const next = new Set(set);
  if (on) next.add(key);
  else next.delete(key);
  return next;
}

function PickAll<Row>({ selection, keys }: { selection: TableSelection<Row>; keys: readonly string[] }): ReactNode {
  const all = selection.all ?? keys;
  const count = all.filter((k) => selection.selected.has(k)).length;
  return (
    <th className="k-td k-td-pick" role="columnheader" scope="col">
      <Checkbox
        aria-label={selection.allLabel}
        checked={count === 0 ? false : count === all.length ? true : "indeterminate"}
        onCheckedChange={(on) => selection.onSelectedChange(on === true ? new Set(all) : new Set())}
      />
    </th>
  );
}

function Cells<Row>({ row, columns, span }: { row: Row; columns: TableColumns<Row>; span: TableSpan<Row> | undefined }): ReactNode {
  const at = span ? columns.findIndex((c) => c.id === span.from) : -1;
  const spanned = span && at >= 0 ? span.cell(row) : null;
  const wide = columns.length - at;
  return (
    <>
      {(spanned === null ? columns : columns.slice(0, at)).map((c) => (
        <td key={c.id} className="k-td" role="cell" data-col={c.id} data-align={c.align}>
          {c.cell(row)}
        </td>
      ))}
      {spanned === null ? null : (
        <td className="k-td" role="cell" data-span="" colSpan={wide} style={{ gridColumn: `span ${wide}` }}>
          {spanned}
        </td>
      )}
    </>
  );
}

export function Table<Row>({ label, columns, rows, rowKey, sort, onSortChange, selection, layout = { kind: "rows" }, rowProps, bodyRef, span, className }: TableProps<Row>): ReactNode {
  const keys = rows.map(rowKey);
  const style = { "--k-table-cols": tableTracks(columns, selection !== undefined) } as CSSProperties;
  return (
    <table className={cx("k-table", className)} role="table" aria-label={label} aria-rowcount={layout.kind === "virtual" ? layout.count + 1 : undefined} data-layout={layout.kind} style={style}>
      <thead className="k-thead" role="rowgroup">
        <tr className="k-tr k-tr-head" role="row" aria-rowindex={layout.kind === "virtual" ? 1 : undefined}>
          {selection ? <PickAll selection={selection} keys={keys} /> : null}
          {columns.map((c) => (
            <Header key={c.id} column={c} sort={sort} onSortChange={onSortChange} />
          ))}
        </tr>
      </thead>
      <tbody ref={bodyRef} className="k-tbody" role="rowgroup" style={layout.kind === "virtual" ? { height: layout.height } : undefined}>
        {rows.map((row, i) => {
          const key = keys[i] ?? rowKey(row);
          const picked = selection?.selected.has(key) ?? false;
          return (
            <tr key={key} className="k-tr" role="row" data-rx="row" data-selected={picked ? "" : undefined} {...rowProps?.(row, i)}>
              {selection ? (
                <td className="k-td k-td-pick" role="cell">
                  <Checkbox aria-label={selection.rowLabel(row)} checked={picked} onCheckedChange={(on) => selection.onSelectedChange(toggle(selection.selected, key, on === true))} />
                </td>
              ) : null}
              <Cells row={row} columns={columns} span={span} />
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
