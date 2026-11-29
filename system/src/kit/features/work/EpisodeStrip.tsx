import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { rippleDelay } from "../../motion/timing";
import { cx } from "../../primitives/cx";
import { createTooltipController, SharedTooltip, TooltipTrigger } from "../../primitives/tooltip";
import { fold, type Segment } from "./fold";
import type { CellStatus, StripGroup } from "./types";
import "./strip.css";

export interface EpisodeStripProps {
  groups: readonly StripGroup[];
  size?: "lg" | "sm";
  label: string;
  className?: string;
}

const live = (s: CellStatus): boolean => s === "downloading" || s === "converting";

function head(seg: Segment): string {
  const first = seg.cells[0];
  const last = seg.cells[seg.cells.length - 1];
  if (!first || !last) return "";
  if (seg.cells.length > 1) return `${first.code} to ${last.code}`;
  return first.title ? `${first.code} · ${first.title}` : first.code;
}

function word(seg: Segment): string {
  const first = seg.cells[0];
  if (!first) return "";
  return seg.cells.length > 1 ? `${seg.cells.length} episodes · ${first.word}` : first.word;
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

export function EpisodeStrip({ groups, size = "lg", label, className }: EpisodeStripProps): ReactNode {
  const [tips] = useState(() => createTooltipController<Segment>());
  const segs = groups.map((g) => fold(g));
  const delays = useRipple(segs);
  const cls = cx("wk-strip", className);
  const span = (seg: Segment): CSSProperties => ({ flexGrow: seg.cells.length });

  if (size === "sm")
    return (
      <span className={cls} data-size="sm" role="img" aria-label={label}>
        {segs.map((g, i) => (
          <span key={i} className="wk-strip-group" style={{ flexGrow: g.reduce((n, s) => n + s.cells.length, 0) }}>
            {g.map((seg) => (
              <span key={seg.key} className="wk-hit" style={span(seg)}>
                <Bar seg={seg} delay={delays.get(seg.key) ?? 0} />
              </span>
            ))}
          </span>
        ))}
      </span>
    );

  return (
    <div className={cls} data-size="lg" role="group" aria-label={label}>
      {segs.map((g, i) => (
        <span key={i} className="wk-strip-group" style={{ flexGrow: g.reduce((n, s) => n + s.cells.length, 0) }}>
          {g.map((seg) => (
            <TooltipTrigger
              key={seg.key}
              controller={tips}
              payload={seg}
              render={<span className="wk-hit" style={span(seg)} aria-label={`${head(seg)}, ${word(seg)}`} />}
            >
              <Bar seg={seg} delay={delays.get(seg.key) ?? 0} />
            </TooltipTrigger>
          ))}
        </span>
      ))}
      <SharedTooltip controller={tips}>
        {(seg) => (
          <span className="wk-tip">
            <span className="wk-tip-dot" data-status={seg.status} />
            <b>{head(seg)}</b>
            <span>{word(seg)}</span>
          </span>
        )}
      </SharedTooltip>
    </div>
  );
}
