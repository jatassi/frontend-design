import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { rippleDelay } from "../../motion/timing";
import { cx } from "../../primitives/cx";
import { Tooltip } from "../../primitives/tooltip";
import { fold, type Segment } from "./fold";
import type { CellStatus, StripCell, StripGroup } from "./types";

export interface EpisodeStripProps {
  groups: readonly StripGroup[];
  label: string;
  copy: StripCopy;
  className?: string | undefined;
}

export interface StripCopy {
  range: (first: StripCell, last: StripCell) => string;
  count: (cells: number, word: string) => string;
}

const live = (s: CellStatus): boolean => s === "downloading" || s === "converting";

function head(seg: Segment, copy: StripCopy): string {
  const first = seg.cells[0];
  const last = seg.cells[seg.cells.length - 1];
  if (!first || !last) return "";
  if (seg.cells.length > 1) return copy.range(first, last);
  return first.title ? `${first.code} · ${first.title}` : first.code;
}

function word(seg: Segment, copy: StripCopy): string {
  const first = seg.cells[0];
  if (!first) return "";
  return seg.cells.length > 1 ? copy.count(seg.cells.length, first.word) : first.word;
}

function Bar({ seg, delay }: { seg: Segment; delay: number }): ReactNode {
  const p = seg.cells.length === 1 ? seg.cells[0]?.progress : undefined;
  return (
    <span
      className="wk-cell"
      data-status={seg.status}
      data-off={seg.monitored ? undefined : ""}
      style={delay > 0 ? ({ "--d": `${delay}ms` } as CSSProperties) : undefined}
    >
      {live(seg.status) ? <span className="wk-cell-fill" style={{ "--p": p ?? 0 } as CSSProperties} /> : null}
      {seg.status === "upgradable" ? <span className="wk-cell-dot" /> : null}
    </span>
  );
}

function useRipple(groups: readonly Segment[][]): Map<string, number> {
  const seen = useRef<Map<string, CellStatus> | null>(null);
  const delays = new Map<string, number>();
  const prev = seen.current;
  if (prev) {
    let rank = 0;
    for (const g of groups) for (const s of g) if (prev.has(s.key) && prev.get(s.key) !== s.status) delays.set(s.key, rippleDelay(rank++));
  }
  useEffect(() => {
    const next = new Map<string, CellStatus>();
    for (const g of groups) for (const s of g) next.set(s.key, s.status);
    seen.current = next;
  });
  return delays;
}

export function EpisodeStrip({ groups, label, copy, className }: EpisodeStripProps): ReactNode {
  const segs = groups.map((g) => fold(g));
  const delays = useRipple(segs);
  const span = (cells: number): CSSProperties => ({ "--n": cells }) as CSSProperties;

  return (
    <div className={cx("wk-strip", className)} role="group" aria-label={label}>
      {segs.map((g, i) => (
        <span key={i} className="wk-strip-group" style={span(g.reduce((n, s) => n + s.cells.length, 0))}>
          {g.map((seg) => (
            <Tooltip
              key={seg.key}
              content={
                <span className="wk-tip">
                  <span className="wk-tip-dot" data-status={seg.status} />
                  <b>{head(seg, copy)}</b>
                  <span>{word(seg, copy)}</span>
                </span>
              }
            >
              <span className="wk-hit" style={span(seg.cells.length)} role="img" aria-label={`${head(seg, copy)}, ${word(seg, copy)}`}>
                <Bar seg={seg} delay={delays.get(seg.key) ?? 0} />
              </span>
            </Tooltip>
          ))}
        </span>
      ))}
    </div>
  );
}
