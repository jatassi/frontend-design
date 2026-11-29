import { useState, type CSSProperties, type ReactNode } from "react";
import { createTooltipController, SharedTooltip, TooltipTrigger } from "../../primitives/tooltip";
import type { Segment } from "./types";
import "./journey.css";

export interface StageTrackProps {
  segments: readonly Segment[];
  className?: string;
}

const summary = (segments: readonly Segment[]): string =>
  (segments.find((s) => s.state === "failed" || s.state === "current") ?? segments[segments.length - 1])?.tip ?? "";

export function StageTrack({ segments, className }: StageTrackProps): ReactNode {
  const [tips] = useState(() => createTooltipController<string>());
  return (
    <span className={className ? `st ${className}` : "st"} role="group" aria-label={summary(segments)}>
      {segments.map((s) => (
        <TooltipTrigger
          key={s.stop}
          controller={tips}
          payload={s.tip}
          render={
            <span
              className="st-seg"
              data-state={s.state}
              data-waiting={s.waiting || undefined}
              style={{ "--p": s.state === "current" ? s.progress : s.state === "ahead" || s.state === "skip" ? 0 : 1 } as CSSProperties}
            >
              <span className="st-fill" />
            </span>
          }
        />
      ))}
      <SharedTooltip controller={tips}>{(tip) => tip}</SharedTooltip>
    </span>
  );
}
