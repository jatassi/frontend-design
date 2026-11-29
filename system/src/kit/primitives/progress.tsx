import { Progress as Base, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/react/progress";
import type { CSSProperties, ReactNode } from "react";
import "./bars.css";

export interface ProgressProps {
  value: number | null;
  max?: number;
  label?: ReactNode;
  reading?: ReactNode;
  tone?: "ink" | "warn" | "bad";
  glide?: number;
  "aria-label"?: string;
}

export function Progress({ value, max = 100, label, reading, tone = "ink", glide = 1000, "aria-label": aria }: ProgressProps): ReactNode {
  return (
    <Base className="k-bar" value={value} max={max} data-tone={tone} aria-label={aria} style={{ "--glide": `${glide}ms` } as CSSProperties}>
      {label !== undefined || reading !== undefined ? (
        <div className="k-bar-head">
          {label !== undefined ? <ProgressLabel className="k-bar-label">{label}</ProgressLabel> : <span />}
          {reading !== undefined ? <span className="k-bar-reading">{reading}</span> : null}
        </div>
      ) : null}
      <ProgressTrack className="k-bar-track">
        <ProgressIndicator className="k-bar-fill" />
      </ProgressTrack>
    </Base>
  );
}
