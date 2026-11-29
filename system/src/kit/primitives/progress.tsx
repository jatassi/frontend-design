import { Progress as Base, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/react/progress";
import { useState, type CSSProperties, type ReactNode } from "react";
import "../motion/shimmer.css";
import "./bars.css";

type Tone = "ink" | "warn" | "bad";

export interface ProgressProps {
  value: number | null;
  max?: number;
  label?: ReactNode;
  reading?: ReactNode;
  tone?: Tone;
  glide?: number;
  "aria-label"?: string;
}

type Shimmer = "run" | "last" | "off";

function useShimmer(value: number | null, max: number, tone: Tone): Shimmer {
  const running = value !== null && value < max && tone === "ink";
  const [ran, setRan] = useState(running);
  if (running && !ran) setRan(true);
  if (running) return "run";
  return ran && value !== null && value >= max ? "last" : "off";
}

function Head({ label, reading }: { label: ReactNode; reading: ReactNode }): ReactNode {
  if (label === undefined && reading === undefined) return null;
  return (
    <div className="k-bar-head">
      {label !== undefined ? <ProgressLabel className="k-bar-label">{label}</ProgressLabel> : <span />}
      {reading !== undefined ? <span className="k-bar-reading">{reading}</span> : null}
    </div>
  );
}

export function Progress({ value, max = 100, label, reading, tone = "ink", glide = 1000, "aria-label": aria }: ProgressProps): ReactNode {
  const shimmer = useShimmer(value, max, tone);
  const style = { "--glide": `${glide}ms` } as CSSProperties;
  return (
    <Base className="k-bar" value={value} max={max} data-tone={tone} aria-label={aria} style={style}>
      <Head label={label} reading={reading} />
      <ProgressTrack className="k-bar-track">
        <ProgressIndicator className="k-bar-fill k-shimmer" data-shimmer={shimmer} />
      </ProgressTrack>
    </Base>
  );
}
