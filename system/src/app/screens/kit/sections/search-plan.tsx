import { useEffect, useState, type ReactNode } from "react";
import { Button, Tray, TrayRow } from "../../../../kit";
import { SearchPlan } from "../../../../kit/features/search-plan";
import { planView } from "../../../map/work";
import { seconds, worldAt, type Action, type ReleaseId, type SearchId, type WorkId } from "../../../world";
import type { KitSection } from "../section";

const start = 10;
const open: Action = { type: "openSearch", work: "sodium-nights" as WorkId, season: 1, at: seconds(start) };
const searchId = "search-0" as SearchId;

const moments = [
  { label: "Searching", at: start + 1.8, note: "2 of 4 Indexers have answered. The alive light runs along the sheet's edge." },
  { label: "Settled", at: start + 5, note: "Every Indexer answered. The plan holds 2 Grabs; the rest explain themselves." },
] as const;

function SearchPlanSpecimen(): ReactNode {
  const [t, setT] = useState<number | null>(null);
  const [live, setLive] = useState<{ t0: number } | null>(null);
  const [grab, setGrab] = useState<Action | null>(null);

  useEffect(() => {
    if (!live) return;
    const tick = (): void => setT(start + (performance.now() - live.t0) / 1000);
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [live]);

  const world = t === null ? null : worldAt(t, grab ? [open, grab] : [open]);
  const plan = world?.search ? planView(world.search) : null;

  useEffect(() => {
    if (plan?.status !== "grabbed") return;
    const id = setTimeout(() => {
      setT(null);
      setLive(null);
      setGrab(null);
    }, 600);
    return () => clearTimeout(id);
  }, [plan?.status]);

  const close = (): void => {
    setT(null);
    setLive(null);
    setGrab(null);
  };

  return (
    <div className="fd">
      <div className="fd-block">
        <h3>Manual search</h3>
        <p>A sheet from the right on desktop and a drawer on a phone. Indexers report in, the plan converges, and each Release it skips says why.</p>
        <Tray title="Open the sheet" count="Sodium Nights · Season 1">
          <TrayRow>
            <span className="kp-row-main">
              <b>Live</b>
              <span className="kp-sub">Runs the search from the first Indexer to Grab.</span>
            </span>
            <Button variant="ink" icon="search" onClick={() => setLive({ t0: performance.now() })}>
              Run a search
            </Button>
          </TrayRow>
          {moments.map((m) => (
            <TrayRow key={m.label}>
              <span className="kp-row-main">
                <b>{m.label}</b>
                <span className="kp-sub">{m.note}</span>
              </span>
              <Button onClick={() => setT(m.at)}>Open</Button>
            </TrayRow>
          ))}
        </Tray>
      </div>
      <SearchPlan
        open={plan !== null}
        onOpenChange={(next) => {
          if (!next) close();
        }}
        plan={plan}
        onGrab={(ids) => {
          const at = t ?? start;
          setGrab({ type: "grab", search: searchId, releases: ids as readonly ReleaseId[], at: seconds(at) });
          if (!live) setLive({ t0: performance.now() - (at - start) * 1000 });
        }}
      />
    </div>
  );
}

export const section: KitSection = {
  id: "search-plan",
  title: "Search plan",
  description: "Manual search for a Work, with the reason behind every pick.",
  order: 45,
  Component: SearchPlanSpecimen,
};
