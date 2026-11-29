import { useEffect, useState, type ReactNode } from "react";
import {
  Bone,
  Button,
  Chip,
  Progress,
  progressVariants,
  Skeleton,
  Spinner,
  spinnerVariants,
  StageTrack,
  Tray,
  TrayRow,
  type ProgressVariant,
  type Segment,
  type SpinnerVariant,
} from "../../../../kit";
import type { KitSection } from "../section";
import "./primitives.css";
import "./loading.css";

const progressNames: Record<ProgressVariant, { name: string; note: string }> = {
  bar: { name: "Bar", note: "Light passes along the fill" },
  ticks: { name: "Ticks", note: "Lights one tick at a time" },
  narrate: { name: "Narrated", note: "The reading rides the head" },
  ring: { name: "Ring", note: "The number sits inside" },
};

const spinnerNames: Record<SpinnerVariant, { name: string; note: string }> = {
  orbit: { name: "Orbit", note: "A short pill laps a hairline ring" },
  comet: { name: "Comet", note: "An arc with a tapered tail" },
  ticks: { name: "Dial", note: "Eight hairlines step round" },
  step: { name: "Step", note: "A square turns into a circle, one quarter at a time" },
  wave: { name: "Wave", note: "Three dots brighten in turn" },
  ring: { name: "Ring", note: "Round one, for comparison" },
};

const defaultBar: ProgressVariant = "bar";
const defaultSpinner: SpinnerVariant = "orbit";

const steps = [7, 12, 5, 14, 9, 11, 6, 13, 8, 15] as const;
const rates = [8.4, 9.1, 7.6, 10.2, 8.8, 9.6, 6.9, 11.4, 8.1, 9.9] as const;
const report = 650;
const rest = 1800;
const sizeGb = 4.2;

interface Run {
  lap: number;
  tick: number;
  value: number;
  rate: number;
}

const start: Run = { lap: 0, tick: 0, value: 0, rate: rates[0] };

function advance(r: Run): Run {
  if (r.value >= 100) return { ...start, lap: r.lap + 1 };
  const tick = r.tick + 1;
  const i = tick % steps.length;
  return { lap: r.lap, tick, value: Math.min(100, r.value + (steps[i] ?? 9)), rate: rates[i] ?? rates[0] };
}

function useRun(): Run {
  const [run, setRun] = useState(start);
  useEffect(() => {
    const t = setTimeout(() => setRun(advance), run.value >= 100 ? rest : report);
    return () => clearTimeout(t);
  }, [run]);
  return run;
}

const left = (r: Run): string => {
  const s = Math.round(((100 - r.value) / 100) * sizeGb * 1024 / r.rate);
  return s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s left` : `${s}s left`;
};

function running(variant: ProgressVariant, r: Run): ReactNode {
  const done = r.value >= 100;
  if (variant === "narrate")
    return (
      <Progress
        key={r.lap}
        variant={variant}
        value={r.value}
        label={done ? "Downloaded" : "Downloading"}
        reading={
          done ? (
            <>
              <b>{sizeGb} GB</b> · done
            </>
          ) : (
            <>
              <b>{r.value}%</b> · {r.rate.toFixed(1)} MB/s · {left(r)}
            </>
          )
        }
        glide={report}
      />
    );
  if (variant === "ring")
    return (
      <Progress
        key={r.lap}
        variant={variant}
        value={r.value}
        label={done ? "Downloaded" : "Downloading"}
        reading={done ? `${sizeGb} GB` : `${r.rate.toFixed(1)} MB/s · ${left(r)}`}
        glide={report}
      />
    );
  return (
    <Progress
      key={r.lap}
      variant={variant}
      value={r.value}
      label={done ? "Downloaded" : "Downloading"}
      reading={
        done ? (
          `${sizeGb} GB`
        ) : (
          <>
            {r.value}% <span>· {r.rate.toFixed(1)} MB/s</span>
          </>
        )
      }
      glide={report}
    />
  );
}

function still(variant: ProgressVariant, state: "stalled" | "failed" | "waiting"): ReactNode {
  if (state === "waiting") return <Progress variant={variant} value={null} label="Waiting for seedbox" reading={variant === "narrate" ? "Queued 2 of 3" : undefined} />;
  if (state === "stalled")
    return (
      <Progress
        variant={variant}
        value={72}
        tone="warn"
        label="Stalled"
        reading={variant === "narrate" ? <><b>72%</b> · no peers for 4m</> : variant === "ring" ? "No peers for 4m" : <>72% <span>· no peers</span></>}
      />
    );
  return (
    <Progress
      variant={variant}
      value={18}
      tone="bad"
      label="Failed at Import"
      reading={variant === "narrate" ? <><b>18%</b> · disk full</> : variant === "ring" ? "Disk full" : <>18% <span>· disk full</span></>}
    />
  );
}

const stops = ["Search", "Grab", "Download", "Import"] as const;

function staged(r: Run): Segment[] {
  const done = r.value >= 100;
  return stops.map((stop, i) => {
    const state = i < 2 || (i === 2 && done) ? "done" : i === 2 || (i === 3 && done) ? "current" : "ahead";
    return { stop, state, progress: i === 2 ? r.value / 100 : 0, waiting: false, tip: `${stop}${state === "current" && i === 2 ? ` · ${r.value}%` : ""}` };
  });
}

function Name({ name, note, pick }: { name: string; note: string; pick: boolean }): ReactNode {
  return (
    <span className="ld-name">
      <b>
        {name}
        {pick ? <Chip variant="count">Default</Chip> : null}
      </b>
      <span>{note}</span>
    </span>
  );
}

function ProgressCandidates(): ReactNode {
  const r = useRun();
  return (
    <Tray title="Progress" count={`${progressVariants.length} candidates`}>
      <div className="ld-grid ld-progress" role="table" aria-label="Progress candidates">
        <div className="ld-head" role="row">
          <span role="columnheader">Candidate</span>
          <span role="columnheader">Running, then done</span>
          <span role="columnheader">Stalled</span>
          <span role="columnheader">Failed</span>
          <span role="columnheader">Unknown length</span>
        </div>
        {progressVariants.map((v) => (
          <div key={v} className="ld-row" role="row" data-variant={v}>
            <span role="rowheader">
              <Name name={progressNames[v].name} note={progressNames[v].note} pick={v === defaultBar} />
            </span>
            <span role="cell">{running(v, r)}</span>
            <span role="cell">{still(v, "stalled")}</span>
            <span role="cell">{still(v, "failed")}</span>
            <span role="cell">{still(v, "waiting")}</span>
          </div>
        ))}
        <div className="ld-row" role="row">
          <span role="rowheader">
            <Name name="Staged" note="The stage track shares the same light" pick={false} />
          </span>
          <span role="cell" className="ld-staged">
            <StageTrack segments={staged(r)} />
            <span className="ld-staged-line">{r.value >= 100 ? "Importing" : `Downloading · ${r.value}%`}</span>
          </span>
        </div>
      </div>
    </Tray>
  );
}

const sizes = [12, 14, 16] as const;

function SpinnerCandidates(): ReactNode {
  return (
    <Tray title="Spinners" count={`${spinnerVariants.length - 1} candidates`}>
      <div className="ld-grid ld-spinners" role="table" aria-label="Spinner candidates">
        <div className="ld-head" role="row">
          <span role="columnheader">Candidate</span>
          {sizes.map((s) => (
            <span key={s} role="columnheader" className="ld-c">
              {s}px
            </span>
          ))}
          <span role="columnheader">In a button</span>
          <span role="columnheader">Toast</span>
          <span role="columnheader">Status mark</span>
        </div>
        {spinnerVariants.map((v) => (
          <div key={v} className="ld-row" role="row" data-variant={v}>
            <span role="rowheader">
              <Name name={spinnerNames[v].name} note={spinnerNames[v].note} pick={v === defaultSpinner} />
            </span>
            {sizes.map((s) => (
              <span key={s} role="cell" className="ld-c ld-size">
                <Spinner variant={v} size={s} />
              </span>
            ))}
            <span role="cell">
              <Button size="sm" lead={<Spinner variant={v} />}>
                Searching 2 of 4
              </Button>
            </span>
            <span role="cell">
              <span className="ld-toast">
                <span className="k-toast-lead" data-tile="">
                  <Spinner variant={v} className="k-toast-spin" />
                </span>
                <span className="ld-toast-text">
                  <b>Grabbing release</b>
                  <span>WEBDL-1080p · 2.1 GB</span>
                </span>
              </span>
            </span>
            <span role="cell" className="ld-markword">
              <span className="k-mark" data-status="run" style={{ width: 18, height: 18 }}>
                <Spinner variant={v} />
              </span>
              Transferring
            </span>
          </div>
        ))}
      </div>
    </Tray>
  );
}

const releases = [
  { title: "The Copper Coast", meta: "WEBDL-1080p · 4 Indexers", size: "4.2 GB" },
  { title: "Harbour Weather", meta: "Bluray-2160p · 2 Indexers", size: "18.6 GB" },
  { title: "Low Tide", meta: "WEBDL-720p · 3 Indexers", size: "1.9 GB" },
  { title: "Salt and Signal", meta: "HDTV-1080p · 1 Indexer", size: "2.8 GB" },
] as const;

const hold = 2600;

function SkeletonGroup(): ReactNode {
  const [loading, setLoading] = useState(true);
  const [lap, setLap] = useState(0);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), hold);
    return () => clearTimeout(t);
  }, [loading, lap]);
  return (
    <Tray
      title="Releases"
      count={loading ? "Searching" : `${releases.length} found`}
      actions={
        <Button
          size="sm"
          variant="ghost"
          icon="retry"
          onClick={() => {
            setLoading(true);
            setLap((n) => n + 1);
          }}
        >
          Replay
        </Button>
      }
    >
      <Skeleton
        key={lap}
        loading={loading}
        bones={releases.map((r) => (
          <TrayRow key={r.title}>
            <Bone width="28px" />
            <span className="kp-row-main">
              <b>
                <Bone text={r.title} />
              </b>
              <span className="kp-sub">
                <Bone text={r.meta} />
              </span>
            </span>
            <span className="ld-size-col">
              <Bone text={r.size} />
            </span>
          </TrayRow>
        ))}
      >
        {releases.map((r) => (
          <TrayRow key={r.title}>
            <span className="ld-art" aria-hidden="true" />
            <span className="kp-row-main">
              <b>{r.title}</b>
              <span className="kp-sub">{r.meta}</span>
            </span>
            <span className="ld-size-col">{r.size}</span>
          </TrayRow>
        ))}
      </Skeleton>
    </Tray>
  );
}

function Block({ title, note, children }: { title: string; note: string; children: ReactNode }): ReactNode {
  return (
    <div className="fd-block">
      <h3>{title}</h3>
      <p>{note}</p>
      {children}
    </div>
  );
}

function Loading(): ReactNode {
  return (
    <div className="fd ld">
      <Block title="Progress" note="Light passes along the filled part while work runs, makes one last pass when it finishes, and holds still when the work stalls or fails.">
        <ProgressCandidates />
      </Block>
      <Block title="Spinners" note="Each one reads at 12px. Under reduced motion they stop moving and breathe.">
        <SpinnerCandidates />
      </Block>
      <Block title="Skeleton" note="Nothing shows for the first 150ms. Then one band of light crosses the whole group, and each row replaces its bone in turn.">
        <SkeletonGroup />
      </Block>
    </div>
  );
}

export const section: KitSection = {
  id: "loading",
  title: "Loading",
  description: "Progress, spinners and skeletons, with candidates side by side.",
  order: 25,
  Component: Loading,
};
