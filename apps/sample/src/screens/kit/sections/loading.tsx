import { useEffect, useState, type ReactNode } from "react";
import { Button, Progress, Skeleton, Spinner, StatusMark, Tray, TrayRow } from "@jatassi/kit";
import { StageTrack, type Segment } from "@jatassi/kit/features";
import type { KitSection } from "../section";
import "./primitives.css";
import "./loading.css";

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

const stops = ["Search", "Grab", "Download", "Import"] as const;

function staged(r: Run): Segment[] {
  const done = r.value >= 100;
  return stops.map((stop, i) => {
    const state = i < 2 || (i === 2 && done) ? "done" : i === 2 || (i === 3 && done) ? "current" : "ahead";
    return { stop, state, progress: i === 2 ? r.value / 100 : 0, waiting: false, tip: `${stop}${state === "current" && i === 2 ? ` · ${r.value}%` : ""}` };
  });
}

function Cell({ label, children }: { label: string; children: ReactNode }): ReactNode {
  return (
    <figure className="ld-cell">
      <figcaption>{label}</figcaption>
      {children}
    </figure>
  );
}

function Bars(): ReactNode {
  const r = useRun();
  const done = r.value >= 100;
  return (
    <Tray title="Progress">
      <div className="ld-bars">
        <Cell label="Running, then done">
          <Progress
            key={r.lap}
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
        </Cell>
        <Cell label="Stalled">
          <Progress value={72} tone="warn" label="Stalled" reading={<>72% <span>· no peers</span></>} />
        </Cell>
        <Cell label="Failed">
          <Progress value={18} tone="bad" label="Failed at Import" reading={<>18% <span>· disk full</span></>} />
        </Cell>
        <Cell label="Unknown length">
          <Progress value={null} label="Waiting for seedbox" />
        </Cell>
      </div>
      <div className="ld-job">
        <Cell label="Job">
          <StageTrack segments={staged(r)} />
          <span className="ld-staged-line">{done ? "Importing" : `Downloading · ${r.value}%`}</span>
        </Cell>
      </div>
    </Tray>
  );
}

const sizes = [12, 14, 16] as const;

function Spinners(): ReactNode {
  return (
    <Tray title="Spinner">
      <div className="ld-spins">
        <Cell label="12, 14 and 16px">
          <span className="ld-sizes">
            {sizes.map((s) => (
              <Spinner key={s} size={s} />
            ))}
          </span>
        </Cell>
        <Cell label="In a button">
          <Button size="sm" lead={<Spinner />}>
            Searching 2 of 4
          </Button>
        </Cell>
        <Cell label="In a toast">
          <span className="ld-toast">
            <span className="k-toast-lead" data-tile="">
              <Spinner className="k-toast-spin" />
            </span>
            <span className="ld-toast-text">
              <b>Grabbing release</b>
              <span>WEBDL-1080p · 2.1 GB</span>
            </span>
          </span>
        </Cell>
      </div>
      <TrayRow>
        <StatusMark status="run" />
        <span className="kp-row-main">
          <b>Sodium Nights</b>
          <span className="kp-sub">Importing S1E04 · WEBDL-1080p</span>
        </span>
      </TrayRow>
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

type Release = (typeof releases)[number];

function SkeletonGroup(): ReactNode {
  const [found, setFound] = useState<readonly Release[] | null>(null);
  useEffect(() => {
    if (found) return;
    const t = setTimeout(() => setFound(releases), hold);
    return () => clearTimeout(t);
  }, [found]);
  return (
    <Tray
      title="Releases"
      count={found ? `${found.length} found` : "Searching"}
      actions={
        <Button size="sm" variant="ghost" icon="retry" disabled={!found} onClick={() => setFound(null)}>
          Load again
        </Button>
      }
    >
      <Skeleton data={found} sample={releases} label="Searching for releases">
        {(rows) =>
          rows.map((r) => (
            <TrayRow key={r.title}>
              <span className="ld-art" aria-hidden="true" />
              <span className="kp-row-main">
                <b>{r.title}</b>
                <span className="kp-sub">{r.meta}</span>
              </span>
              <span className="ld-size-col">{r.size}</span>
            </TrayRow>
          ))
        }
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
      <Block title="Progress" note="Light passes along the filled part while work runs, makes one last pass when it finishes, and holds still when the work stalls or fails. A job shows the same bar inside its stage track.">
        <Bars />
      </Block>
      <Block title="Spinner" note="An arc with a tapered tail. It reads at 12px, and under reduced motion it stops turning and breathes.">
        <Spinners />
      </Block>
      <Block title="Skeleton" note="The bones are measured from the rows they stand in for. Nothing shows for the first 150ms, then light crosses the group, and the rows crossfade in from the top, one after another.">
        <SkeletonGroup />
      </Block>
    </div>
  );
}

export const section: KitSection = {
  id: "loading",
  title: "Loading",
  description: "Progress, the spinner and the skeleton.",
  order: 25,
  Component: Loading,
};
