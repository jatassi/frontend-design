import { useEffect, useRef, useState, type ReactNode } from "react";
import { MorphText, useFlipList } from "../../../../kit/motion";
import { Bone, Button, Skeleton, Spinner, StatusMark, StepTrail, Tray, TrayRow, type Step, type StepStatus } from "../../../../kit/primitives";
import type { KitSection } from "../section";
import "./primitives.css";

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

type Search = { at: "idle" } | { at: "searching"; heard: number } | { at: "done" };
const indexerCount = 4;

function MorphingButton(): ReactNode {
  const [search, setSearch] = useState<Search>({ at: "idle" });
  const run = async (): Promise<void> => {
    if (search.at === "done") {
      setSearch({ at: "idle" });
      return;
    }
    for (let heard = 1; heard <= indexerCount; heard++) {
      setSearch({ at: "searching", heard });
      await wait(650);
    }
    setSearch({ at: "done" });
  };
  if (search.at === "searching")
    return (
      <Button variant="secondary" lead={<Spinner />} morphKey="searching" aria-live="polite">
        {`Searching ${search.heard} of ${indexerCount}`}
      </Button>
    );
  if (search.at === "done")
    return (
      <Button variant="secondary" icon="check" onClick={() => void run()}>
        Grabbed 1 release
      </Button>
    );
  return (
    <Button variant="ink" icon="search" onClick={() => void run()}>
      Search
    </Button>
  );
}

const lines = ["Waiting for seedbox", "Transferring from seedbox", "Imported 10 of 10 episodes"] as const;

function StatusLine(): ReactNode {
  const [i, setI] = useState(0);
  return (
    <div className="mo-row">
      <StatusMark status={i === 2 ? "ok" : i === 1 ? "run" : "warn"} />
      <MorphText>{lines[i] ?? lines[0]}</MorphText>
      <Button size="sm" variant="ghost" onClick={() => setI((n) => (n + 1) % lines.length)}>
        Next
      </Button>
    </div>
  );
}

interface Work {
  id: string;
  title: string;
  meta: string;
}

const seed: readonly Work[] = [
  { id: "orbit", title: "The Long Orbit", meta: "2024 · HD 1080p" },
  { id: "tide", title: "Low Tide Country", meta: "2023 · Ultra HD" },
  { id: "copper", title: "The Copper Coast", meta: "Season 2 · HD 1080p" },
  { id: "salt", title: "Salt and Signal", meta: "2021 · HD 1080p" },
  { id: "glass", title: "A Year in Glass", meta: "2022 · HD 720p" },
];

const extras: readonly Work[] = [
  { id: "ferry", title: "The Last Ferry", meta: "2020 · HD 1080p" },
  { id: "north", title: "North of the Weir", meta: "Season 1 · Ultra HD" },
  { id: "lamp", title: "Lamplighters", meta: "2019 · HD 1080p" },
];

function shuffle<T>(xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

function WorkRow({ work, status }: { work: Work; status: "wait" | "run" }): ReactNode {
  return (
    <TrayRow data-flip-key={work.id}>
      <StatusMark status={status} />
      <span className="kp-row-main">
        <b>{work.title}</b>
        <span className="kp-sub">{work.meta}</span>
      </span>
    </TrayRow>
  );
}

function Lists(): ReactNode {
  const [wanted, setWanted] = useState<readonly Work[]>(seed);
  const [grabbing, setGrabbing] = useState<readonly Work[]>([]);
  const [spare, setSpare] = useState<readonly Work[]>(extras);
  const wantedRef = useRef<HTMLDivElement>(null);
  const grabbingRef = useRef<HTMLDivElement>(null);
  useFlipList(wantedRef);
  useFlipList(grabbingRef);

  const grab = (): void => {
    const [first, ...rest] = wanted;
    if (!first) return;
    setWanted(rest);
    setGrabbing((g) => [first, ...g]);
  };
  const add = (): void => {
    const [next, ...rest] = spare.length ? spare : grabbing.slice(-1);
    if (!next) return;
    setSpare(spare.length ? rest : spare);
    if (!spare.length) setGrabbing((g) => g.slice(0, -1));
    setWanted((w) => [...w.slice(0, 1), next, ...w.slice(1)]);
  };
  const finish = (): void => setGrabbing((g) => g.slice(0, -1));
  const reset = (): void => {
    setWanted(seed);
    setGrabbing([]);
    setSpare(extras);
  };

  return (
    <div className="kp-stack-lg">
      <div className="mo-row">
        <Button size="sm" onClick={() => setWanted((w) => shuffle(w))}>
          Shuffle
        </Button>
        <Button size="sm" onClick={() => setWanted((w) => (w.length ? [w[w.length - 1] as Work, ...w.slice(0, -1)] : w))}>
          Last to top
        </Button>
        <Button size="sm" variant="ink" onClick={grab} disabled={!wanted.length}>
          Grab first
        </Button>
        <Button size="sm" onClick={add}>
          Add
        </Button>
        <Button size="sm" onClick={finish} disabled={!grabbing.length}>
          Finish one
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}>
          Reset
        </Button>
      </div>
      <div className="mo-lists">
        <Tray title="Wanted" count={wanted.length}>
          <div ref={wantedRef} className="mo-list">
            {wanted.map((w) => (
              <WorkRow key={w.id} work={w} status="wait" />
            ))}
          </div>
        </Tray>
        <Tray title="Grabbing" count={grabbing.length}>
          <div ref={grabbingRef} className="mo-list">
            {grabbing.map((w) => (
              <WorkRow key={w.id} work={w} status="run" />
            ))}
          </div>
        </Tray>
      </div>
    </div>
  );
}

const releases = [
  { title: "The.Copper.Coast.S02E04.1080p.WEB-DL", meta: "2.9 GB · 140 peers" },
  { title: "The.Copper.Coast.S02E04.720p.HDTV", meta: "1.1 GB · 61 peers" },
  { title: "The.Copper.Coast.S02E04.2160p.WEB", meta: "7.4 GB · 22 peers" },
];

function Handover(): ReactNode {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(t);
  }, [loading]);
  return (
    <Tray
      title="Releases"
      count={loading ? "Searching" : `${releases.length} found`}
      actions={
        <Button size="sm" variant="ghost" icon="retry" onClick={() => setLoading(true)} disabled={loading}>
          Refresh
        </Button>
      }
    >
      <Skeleton
        loading={loading}
        bones={releases.map((r) => (
          <TrayRow key={r.title}>
            <span className="kp-row-main">
              <b>
                <Bone text={r.title} />
              </b>
              <span className="kp-sub">
                <Bone text={r.meta} />
              </span>
            </span>
          </TrayRow>
        ))}
      >
        {releases.map((r) => (
          <TrayRow key={r.title}>
            <span className="kp-row-main">
              <b>{r.title}</b>
              <span className="kp-sub">{r.meta}</span>
            </span>
          </TrayRow>
        ))}
      </Skeleton>
    </Tray>
  );
}

const plan = [
  { id: "search", label: "Search 4 Indexers", meta: "8s" },
  { id: "grab", label: "Grab 1 release", meta: "WEBDL-1080p" },
  { id: "transfer", label: "Transfer from seedbox", meta: "2.9 GB" },
  { id: "import", label: "Import 10 of 10 episodes", meta: "/media/tv" },
] as const;

function stepsAt(done: number, failAt: number | null): Step[] {
  return plan.map((p, i) => {
    let status: StepStatus = "waiting";
    if (i < done) status = "done";
    else if (i === done) status = failAt === i ? "failed" : "running";
    return {
      id: p.id,
      label: p.label,
      status,
      meta: status === "done" ? p.meta : undefined,
      detail: status === "failed" ? "Disk full on /media/tv. Free 2.9 GB and retry." : undefined,
    };
  });
}

function RunningTrail(): ReactNode {
  const [done, setDone] = useState(0);
  const [failAt, setFailAt] = useState<number | null>(null);
  const failed = failAt !== null && done === failAt;
  useEffect(() => {
    if (done >= plan.length || failed) return;
    const t = setTimeout(() => setDone((d) => d + 1), 1100);
    return () => clearTimeout(t);
  }, [done, failed]);
  const finished = done >= plan.length;
  return (
    <Tray
      title="The Copper Coast"
      count={finished ? "Imported" : failed ? "Failed at Import" : `Step ${done + 1} of ${plan.length}`}
      actions={
        <div className="mo-row">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setFailAt(null);
              setDone(0);
            }}
          >
            Run again
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setFailAt(plan.length - 1);
              setDone(0);
            }}
          >
            Run and fail
          </Button>
        </div>
      }
    >
      <StepTrail steps={stepsAt(done, failAt)} />
    </Tray>
  );
}

function Motion(): ReactNode {
  return (
    <div className="fd">
      <div className="fd-block">
        <h3>Morph</h3>
        <p>A control changes size to fit its new words. The new label settles in from a soft blur.</p>
        <Tray title="Morphing button" count="220ms · interruptible">
          <div className="kp-pad kp-stack">
            <MorphingButton />
            <StatusLine />
          </div>
        </Tray>
      </div>
      <div className="fd-block">
        <h3>Lists</h3>
        <p>Rows slide to their new place and the gaps close. Arrivals ripple in 30ms apart.</p>
        <Lists />
      </div>
      <div className="fd-block">
        <h3>Skeleton handover</h3>
        <p>Nothing shows for the first 150ms. Then bones, then each row replaces its bone in turn.</p>
        <Handover />
      </div>
      <div className="fd-block">
        <h3>Step trail</h3>
        <p>Each step settles as it finishes. A failure opens its reason underneath.</p>
        <RunningTrail />
      </div>
    </div>
  );
}

export const section: KitSection = {
  id: "motion",
  title: "Motion",
  description: "Morph, reorder, handover and progress.",
  order: 20,
  Component: Motion,
};
