import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Chip, StatusMark, Tray, TrayRow, useAmbient, useEnv, workLayout, type Status } from "../../kit";
import { SearchPlan } from "../../kit/features/search-plan";
import { SeasonSection, WorkHero } from "../../kit/features/work";
import { useHarness } from "../harness/store";
import { useOpenWork } from "../map/open";
import { autoSearch, heroView, openGrabs, openSeason, planView, searchLabel, seasonViews, type Monitoring } from "../map/work";
import { Page } from "../shell";
import { dispatch, readWorld, stopOf, useWorld, type Grab, type HistoryEntry, type ReleaseId, type SearchId, type SearchRun, type Work as WorkT, type WorkId } from "../world";
import "./work.css";

const settleMs = 1600;
const closeAfterMs = 600;

function grabStatus(g: Grab): Status {
  const s = g.stage.stage;
  return s === "failed" ? "bad" : s === "imported" ? "ok" : s === "waiting" ? "warn" : "run";
}

function startSearch(work: WorkId, season: number | null): SearchId | null {
  dispatch({ type: "openSearch", work, season });
  return readWorld().search?.id ?? null;
}

function useAutoSearch(run: SearchRun | null): {
  season: number | null | undefined;
  label: (season: number | null) => string | null;
  start: (work: WorkId, season: number | null) => void;
} {
  const [auto, setAuto] = useState<{ id: SearchId; season: number | null } | null>(null);
  const mine = auto && run?.id === auto.id ? run : null;
  const state = autoSearch(mine);

  useEffect(() => {
    if (!auto) return;
    if (!mine) {
      setAuto(null);
      return;
    }
    if (mine.status === "settled") {
      const picks = mine.releases.filter((r) => r.chosen).map((r) => r.id);
      if (picks.length > 0) dispatch({ type: "grab", search: mine.id, releases: picks });
      else {
        const t = setTimeout(() => setAuto(null), settleMs);
        return () => clearTimeout(t);
      }
    }
    if (mine.status === "grabbed") {
      const t = setTimeout(() => setAuto(null), settleMs);
      return () => clearTimeout(t);
    }
  }, [auto, mine]);

  return {
    season: auto?.season,
    label: (season) => (auto && auto.season === season ? searchLabel(state) : null),
    start: (work, season) => {
      const id = startSearch(work, season);
      if (id) setAuto({ id, season });
    },
  };
}

function GrabsTray({ grabs }: { grabs: readonly Grab[] }): ReactNode {
  if (grabs.length === 0) return null;
  return (
    <Tray title="Grabs" count={grabs.length}>
      {grabs.map((g) => (
        <TrayRow key={g.id} className="wkp-grab">
          <StatusMark status={grabStatus(g)} label={stopOf(g.stage)} />
          <span className="wkp-grab-main">
            <b>{g.scope ?? g.title}</b>
            <span>{g.line}</span>
          </span>
          <Chip>{g.quality}</Chip>
        </TrayRow>
      ))}
    </Tray>
  );
}

function HistoryTray({ entries }: { entries: readonly HistoryEntry[] }): ReactNode {
  if (entries.length === 0) return null;
  return (
    <Tray title="History" count={entries.length}>
      {entries.map((h) => (
        <TrayRow key={h.id} className="wkp-history">
          <span className="wkp-when">{h.day === "Today" ? h.time : h.day}</span>
          <span className="wkp-what">{h.text}</span>
        </TrayRow>
      ))}
    </Tray>
  );
}

const selectWork = (id: WorkId) => (w: { works: readonly WorkT[] }) => w.works.find((x) => x.id === id) ?? null;

export function Work(): ReactNode {
  const id = useOpenWork();
  const work = useWorld(selectWork(id));
  const run = useWorld((w) => (w.search?.work === id ? w.search : null));
  const grabs = useWorld((w) => openGrabs(w.grabs, id));
  const history = useWorld((w) => w.history.filter((h) => h.work === id).slice(0, 10));
  const { glass } = useHarness();
  const { device } = useEnv();
  const layout = workLayout(glass);
  const auto = useAutoSearch(run);
  const [monitoring, setMonitoring] = useState<Monitoring>(new Map());
  const [manual, setManual] = useState<{ id: SearchId } | null>(null);

  useAmbient(work?.art ? { kind: "artwork", id: work.art, failed: work.state === "failed" } : { kind: "neutral" });

  const plan = manual && run?.id === manual.id ? planView(run) : null;
  const lastPlan = useRef(plan);
  if (plan) lastPlan.current = plan;
  useEffect(() => {
    if (plan?.status !== "grabbed") return;
    const t = setTimeout(() => setManual(null), closeAfterMs);
    return () => clearTimeout(t);
  }, [plan?.status]);

  if (!work) return <Page title="Work" />;

  const hero = heroView(work);
  const seasons = seasonViews(work, monitoring);
  const busy = openSeason(work);
  const searching = auto.season !== undefined;
  const heroLabel = auto.label(null);

  const openManual = (season: number | null): void => {
    const sid = startSearch(work.id, season);
    if (sid) setManual({ id: sid });
  };

  return (
    <Page title={work.title}>
      <div className="wkp" data-layout={layout} data-device={device} data-open-stage={layout === "stage" ? "" : undefined}>
        <WorkHero
          view={hero}
          layout={layout}
          actions={
            <>
              <Button variant="ink" icon="search" morphKey={heroLabel ?? "Search"} disabled={searching && heroLabel === null} onClick={() => auto.start(work.id, null)}>
                {heroLabel ?? "Search"}
              </Button>
              <Button onClick={() => openManual(busy === 0 ? null : busy)}>Manual search</Button>
            </>
          }
        />
        <div className="wkp-body">
          <GrabsTray grabs={grabs} />
          {seasons.map((s) => {
            const label = auto.label(s.number);
            return (
              <SeasonSection
                key={`${work.id}-${s.number}`}
                view={s}
                defaultOpen={s.number === busy}
                onMonitorChange={work.kind === "series" ? (on) => setMonitoring((m) => new Map(m).set(s.number, on)) : undefined}
                actions={
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="search"
                    morphKey={label ?? "Search"}
                    disabled={searching && label === null}
                    onClick={() => auto.start(work.id, work.kind === "movie" ? null : s.number)}
                  >
                    {label ?? "Search"}
                  </Button>
                }
              />
            );
          })}
          <HistoryTray entries={history} />
        </div>
      </div>
      <SearchPlan
        open={manual !== null}
        onOpenChange={(open) => {
          if (!open) setManual(null);
        }}
        plan={plan ?? lastPlan.current}
        onGrab={(ids) => plan && dispatch({ type: "grab", search: plan.id as SearchId, releases: ids as readonly ReleaseId[] })}
      />
    </Page>
  );
}
