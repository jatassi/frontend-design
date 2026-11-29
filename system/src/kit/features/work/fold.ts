import type { CellStatus, StripCell } from "./types";

export interface Segment {
  key: string;
  cells: readonly StripCell[];
  status: CellStatus;
  monitored: boolean;
}

export const foldOver = 24;
const minRun = 4;

const same = (a: StripCell, b: StripCell): boolean => a.status === b.status && a.monitored === b.monitored && a.progress === undefined && b.progress === undefined;

export function fold(cells: readonly StripCell[], over = foldOver): Segment[] {
  const one = (c: StripCell): Segment => ({ key: c.key, cells: [c], status: c.status, monitored: c.monitored });
  if (cells.length <= over) return cells.map(one);
  const out: Segment[] = [];
  let i = 0;
  while (i < cells.length) {
    const first = cells[i] as StripCell;
    let j = i + 1;
    while (j < cells.length && same(first, cells[j] as StripCell)) j++;
    if (j - i >= minRun) out.push({ key: `${first.key}…`, cells: cells.slice(i, j), status: first.status, monitored: first.monitored });
    else for (let k = i; k < j; k++) out.push(one(cells[k] as StripCell));
    i = j;
  }
  return out;
}
