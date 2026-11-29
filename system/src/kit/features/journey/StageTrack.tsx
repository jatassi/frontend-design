import type { CSSProperties, ReactNode } from "react";
import { Tooltip } from "../../primitives/tooltip";
import type { Segment } from "./types";
import "../../motion/shimmer.css";
import "./journey.css";

export interface StageTrackProps {
  segments: readonly Segment[];
}

const summary = (segments: readonly Segment[]): string =>
  (segments.find((s) => s.state === "failed" || s.state === "current") ?? segments[segments.length - 1])?.tip ?? "";

export function StageTrack({ segments }: StageTrackProps): ReactNode {
  return (
    <span className="st" role="group" aria-label={summary(segments)}>
      {segments.map((s) => (
        <Tooltip key={s.stop} content={s.tip}>
          <span
            className="st-seg"
            data-state={s.state}
            data-waiting={s.waiting || undefined}
            style={{ "--p": s.state === "current" ? s.progress : s.state === "ahead" || s.state === "skip" ? 0 : 1 } as CSSProperties}
          >
            <span className="st-fill k-shimmer" data-shimmer={s.state === "current" && !s.waiting ? "run" : "off"} />
          </span>
        </Tooltip>
      ))}
    </span>
  );
}
