import { Meter as Base, MeterIndicator, MeterLabel, MeterTrack } from "@ui-sdk/react/meter";
import type { ReactNode } from "react";
import "./bars.css";

export interface MeterProps {
  value: number;
  max: number;
  label: ReactNode;
  reading?: ReactNode;
  warnAt?: number;
}

export function Meter({ value, max, label, reading, warnAt = 0.85 }: MeterProps): ReactNode {
  const warn = max > 0 && value / max >= warnAt;
  return (
    <Base className="k-bar" value={value} max={max} data-tone={warn ? "warn" : "ink"}>
      <div className="k-bar-head">
        <MeterLabel className="k-bar-label">{label}</MeterLabel>
        {reading !== undefined ? <span className="k-bar-reading">{reading}</span> : null}
      </div>
      <MeterTrack className="k-bar-track">
        <MeterIndicator className="k-bar-fill" />
      </MeterTrack>
    </Base>
  );
}
