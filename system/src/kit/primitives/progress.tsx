import { Progress as Base, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/react/progress";
import { useState, type CSSProperties, type ReactNode } from "react";
import "../motion/shimmer.css";
import "./bars.css";

export const progressVariants = ["bar", "ticks", "narrate", "ring"] as const;
export type ProgressVariant = (typeof progressVariants)[number];
type Tone = "ink" | "warn" | "bad";

export interface ProgressProps {
  value: number | null;
  max?: number;
  label?: ReactNode;
  reading?: ReactNode;
  tone?: Tone;
  glide?: number;
  variant?: ProgressVariant;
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

function Ring({ shimmer, percent }: { shimmer: Shimmer; percent: number | null }): ReactNode {
  return (
    <ProgressTrack className="k-ring">
      <span className="k-ring-fill">
        <span className="k-ring-arc" />
        <span className="k-ring-cap" />
        <span className="k-ring-head" />
      </span>
      <span className="k-ring-glint">
        <span className="k-ring-shine" data-shimmer={shimmer} />
        <span className="k-ring-last" data-shimmer={shimmer} />
      </span>
      {percent !== null ? <span className="k-ring-num">{percent}</span> : null}
    </ProgressTrack>
  );
}

export function Progress({ value, max = 100, label, reading, tone = "ink", glide = 1000, variant = "bar", "aria-label": aria }: ProgressProps): ReactNode {
  const shimmer = useShimmer(value, max, tone);
  const p = value === null || max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  const style = { "--glide": `${glide}ms`, "--k-p": p } as CSSProperties;
  const track = (
    <ProgressTrack className="k-bar-track">
      <ProgressIndicator className="k-bar-fill k-shimmer" data-shimmer={shimmer} />
    </ProgressTrack>
  );
  return (
    <Base className="k-bar" value={value} max={max} data-tone={tone} data-variant={variant} aria-label={aria} style={style}>
      {variant === "ring" ? (
        <>
          <Ring shimmer={shimmer} percent={value === null ? null : Math.round(p * 100)} />
          <Head label={label} reading={reading} />
        </>
      ) : variant === "narrate" ? (
        <>
          <Head label={label} reading={undefined} />
          {track}
          {reading !== undefined ? (
            <div className="k-bar-rail">
              <span className="k-bar-ride">{reading}</span>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <Head label={label} reading={reading} />
          {track}
        </>
      )}
    </Base>
  );
}
