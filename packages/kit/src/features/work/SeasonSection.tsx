import { useState, type CSSProperties, type ReactNode } from "react";
import { IconButton } from "../../primitives/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../../primitives/collapsible";
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover";
import { Switch } from "../../primitives/switch";
import { Table, type TableColumn, type TableColumns, type TableRowProps } from "../../primitives/table";
import { useEnv } from "../../stage/react";
import { Tray, TrayRow } from "../../primitives/tray";
import { EpisodeStrip, type StripCopy } from "./EpisodeStrip";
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

type RowsProps<Row extends EpisodeRow> = Pick<SeasonSectionProps<Row>, "rowActions" | "virtual" | "rowProps"> & { rows: readonly Row[] };

function Detail({ detail }: { detail: SeasonDetail }): ReactNode {
  const [hovered, setHovered] = useState(false);
  return (
    <Popover openOnHover={detail.hover ?? false} closeDelay={160} onOpenChange={(open, { reason }) => setHovered(open && reason === "trigger-hover")}>
      <PopoverTrigger render={<IconButton icon="info" size="sm" label={detail.label} />} />
      <PopoverContent aria-label={detail.label} initialFocus={hovered ? "none" : "auto"} finalFocus={hovered ? "none" : "trigger"}>
        {detail.content}
      </PopoverContent>
    </Popover>
  );
}

function DetailCell<Row>({ column, row }: { column: SeasonColumn<Row>; row: Row }): ReactNode {
  const detail = column.detail?.(row) ?? null;
  if (detail === null) return column.cell(row);
  return (
    <span className="wk-season-cell">
      {column.cell(row)}
      <Detail detail={detail} />
    </span>
  );
}

function List<Row extends EpisodeRow>({ rows, rowActions, virtual, rowProps }: RowsProps<Row>): ReactNode {
  return (
    <div role="list" ref={virtual?.ref} className="wk-season-rows" data-layout={virtual ? "virtual" : undefined} style={virtual ? { height: virtual.height } : undefined}>
      {rows.map((r, i) => (
        <TrayRow
          key={r.key}
          role="listitem"
          className="wk-ep"
          data-off={r.monitored ? undefined : ""}
          aria-posinset={virtual ? virtual.first + i + 1 : undefined}
          aria-setsize={virtual?.count}
          {...rowProps?.(r, i)}
        >
          <span className="wk-ep-code">{r.code}</span>
          <span className="wk-ep-title">{r.title}</span>
          {r.airs ? <span className="wk-ep-airs">{r.airs}</span> : null}
          <span className="wk-ep-state">
            <span className="wk-dot" data-status={r.status} />
            <span>{r.word}</span>
          </span>
          {rowActions ? <span className="wk-ep-actions">{rowActions(r)}</span> : null}
        </TrayRow>
      ))}
    </div>
  );
}

function Lead<Row extends EpisodeRow>({ row, lead, rowActions }: { row: Row; lead: SeasonMatrix<Row>["lead"]; rowActions: ((row: Row) => ReactNode) | undefined }): ReactNode {
  return (
    <span className="wk-ep-lead">
      {lead ? (
        <span className="wk-ep-name">{lead(row)}</span>
      ) : (
        <>
          <span className="wk-ep-code">{row.code}</span>
          <span className="wk-ep-name">
            <span className="wk-ep-title">{row.title}</span>
            {row.airs ? <span className="wk-ep-airs">{row.airs}</span> : null}
          </span>
        </>
      )}
      {rowActions ? <span className="wk-ep-actions">{rowActions(row)}</span> : null}
    </span>
  );
}

type MatrixProps<Row extends EpisodeRow> = RowsProps<Row> & { label: string; matrix: SeasonMatrix<Row> };

function Cards<Row extends EpisodeRow>({ label, matrix, rows, rowActions, virtual, rowProps }: MatrixProps<Row>): ReactNode {
  return (
    <ul aria-label={label} ref={virtual?.ref} className="wk-season-cards" data-layout={virtual ? "virtual" : undefined} style={virtual ? { height: virtual.height } : undefined}>
      {rows.map((r, i) => {
        const span = matrix.span?.(r) ?? null;
        return (
          <li
            key={r.key}
            className="wk-card"
            aria-label={matrix.name ? matrix.name(r) : `${r.code} ${r.title}`}
            data-off={r.monitored ? undefined : ""}
            aria-posinset={virtual ? virtual.first + i + 1 : undefined}
            aria-setsize={virtual?.count}
            {...rowProps?.(r, i)}
          >
            <Lead row={r} lead={matrix.lead} rowActions={rowActions} />
            {span !== null ? (
              <div className="wk-card-span">{span}</div>
            ) : (
              matrix.columns.map((c) => (
                <div key={c.id} className="wk-card-cell" data-col={c.id}>
                  <span className="wk-card-head">{c.header}</span>
                  <DetailCell column={c} row={r} />
                </div>
              ))
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Matrix<Row extends EpisodeRow>(props: MatrixProps<Row>): ReactNode {
  return useEnv().device === "phone" ? <Cards {...props} /> : <MatrixTable {...props} />;
}

function MatrixTable<Row extends EpisodeRow>({ label, matrix, rows, rowActions, virtual, rowProps }: MatrixProps<Row>): ReactNode {
  const episode: TableColumn<Row> = {
    id: "episode",
    header: matrix.episode,
    width: "minmax(180px, 1.4fr)",
    cell: (r) => <Lead row={r} lead={matrix.lead} rowActions={rowActions} />,
  };
  const span = matrix.span;
  const columns: TableColumns<Row> = [episode, ...matrix.columns.map((c): TableColumn<Row> => ({ ...c, cell: (r) => <DetailCell column={c} row={r} /> }))];
  const place = (r: Row, i: number): TableRowProps => ({
    "data-off": r.monitored ? undefined : "",
    ...(virtual ? { "aria-rowindex": virtual.first + i + 2 } : {}),
    ...rowProps?.(r, i),
  });
  return (
    <div className="wk-season-matrix">
      <Table
        label={label}
        columns={columns}
        rows={rows}
        rowKey={(r) => r.key}
        layout={virtual ? { kind: "virtual", height: virtual.height, count: virtual.count } : undefined}
        rowProps={place}
        bodyRef={virtual?.ref}
        span={span ? { from: matrix.columns[0].id, cell: span } : undefined}
      />
    </div>
  );
}

export function SeasonSection<Row extends EpisodeRow = EpisodeRow>({
  view,
  copy,
  defaultOpen,
  open,
  onOpenChange,
  onMonitorChange,
  monitor,
  art,
  actions,
  matrix,
  rowActions,
  virtual,
  rowProps,
}: SeasonSectionProps<Row>): ReactNode {
  const body = { rows: view.rows, rowActions, virtual, rowProps };
  const summary = [view.tally, view.count].filter(Boolean).join(" · ");
  const openProps = open === undefined ? { defaultOpen: defaultOpen ?? false } : { open };
  return (
    <Collapsible {...openProps} {...(onOpenChange ? { onOpenChange: (next: boolean) => onOpenChange(next) } : {})}>
      <Tray
        className="wk-season-tray"
        title={
          <CollapsibleTrigger className="wk-season-toggle" data-art={art ? "" : undefined}>
            {art ? (
              <span className="wk-season-art" aria-hidden="true">
                {art}
              </span>
            ) : null}
            <span className="wk-season-name">{view.label}</span>
            {summary ? <span className="wk-season-tally">{summary}</span> : null}
          </CollapsibleTrigger>
        }
        actions={
          <span className="wk-season-actions">
            {monitor ??
              (onMonitorChange ? <Switch checked={view.monitored} onCheckedChange={onMonitorChange} aria-label={copy.monitor(view)} /> : null)}
            {actions}
          </span>
        }
      >
        {view.cells ? (
          <div className="wk-season-strip">
            <EpisodeStrip groups={[view.cells]} label={view.tally ? `${view.label}, ${view.tally}` : view.label} copy={copy.strip} />
          </div>
        ) : null}
        <CollapsiblePanel className="wk-season-panel">{matrix ? <Matrix label={view.label} matrix={matrix} {...body} /> : <List {...body} />}</CollapsiblePanel>
      </Tray>
    </Collapsible>
  );
}
