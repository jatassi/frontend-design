import { useEffect, useState, type ReactNode } from "react";
import { Button, Segmented, Tray } from "@jatassi/kit";
import { ExposureRoute, NodeRoster, PairingCard, type ExposureView, type NodeRowView, type PairingView } from "@jatassi/kit/features";
import { nodesView } from "../../../map/nodes";
import { pairingTimes, seconds, storyIds, tlsTakes, worldAt, type Action } from "../../../world";
import { pairingCopy, rosterCopy } from "../../../map/copy";
import type { KitSection } from "../section";
import "./nodes.css";

const pair: Action = { type: "startPairing", at: seconds(0) };
const fix: Action = { type: "fixTls", route: storyIds.seedboxUi, at: seconds(0) };
const at = (t: number, actions: readonly Action[] = []) => nodesView(worldAt(t, actions));

const seedboxAt = (t: number): NodeRowView[] => at(t).roster.flatMap((r) => (r.id === "seedbox" ? [{ ...r, id: `seedbox-${t}` }] : []));

function standings(): NodeRowView[] {
  const restarting = seedboxAt(12).map((r) => ({
    ...r,
    id: "seedbox-restarting",
    standing: "restarting" as const,
    word: "Restarting",
    line: "Back in about 20 seconds",
    activity: "Finishing 2 torrents before it stops",
  }));
  return [...[12, 57, 62, 80].flatMap(seedboxAt), ...restarting];
}

const joined: readonly Action[] = [
  { type: "startPairing", at: seconds(-20) },
  { type: "chooseRoles", groups: ["Store", "Process"], at: seconds(-20 + pairingTimes.choosing) },
];

type Moment = "12" | "57" | "62" | "80" | "95";
const moments: readonly { value: Moment; label: string }[] = [
  { value: "12", label: "Online" },
  { value: "57", label: "Reconnecting" },
  { value: "62", label: "Offline" },
  { value: "80", label: "Too long" },
  { value: "95", label: "Back" },
];

function LiveRoster(): ReactNode {
  const [moment, setMoment] = useState<Moment>("12");
  const [paired, setPaired] = useState(false);
  const roster = at(Number(moment), paired ? joined : []).roster;
  return (
    <div className="kn-stack">
      <div className="kn-controls">
        <Segmented options={moments} value={moment} onValueChange={setMoment} size="sm" aria-label="Story moment" />
        <Button size="sm" variant={paired ? "secondary" : "ghost"} onClick={() => setPaired((p) => !p)}>
          {paired ? "Remove den" : "Add den"}
        </Button>
      </div>
      <NodeRoster copy={rosterCopy} nodes={roster} />
    </div>
  );
}

const routeAt = (t: number, actions: readonly Action[]): ExposureView[] =>
  at(t, actions).routes.flatMap((r) => (r.id === storyIds.seedboxUi ? [{ ...r, id: r.state }] : []));

const routeStates = (): ExposureView[] => [...routeAt(0, []), ...routeAt(tlsTakes - 1, [fix]), ...routeAt(tlsTakes, [fix])];

function LiveRoute(): ReactNode {
  const [states] = useState(routeStates);
  const [fixedAt, setFixedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (fixedAt === null) return;
    const id = setInterval(() => setNow(performance.now()), 250);
    return () => clearInterval(id);
  }, [fixedAt]);
  const route = fixedAt === null ? states[0] : (now - fixedAt) / 1000 < tlsTakes ? states[1] : states[2];
  return (
    <div className="kn-stack">
      <Tray
        title="Remote access"
        count="Live"
        actions={
          <Button size="sm" variant="ghost" icon="retry" onClick={() => setFixedAt(null)} disabled={fixedAt === null}>
            Reset
          </Button>
        }
      >
        {route ? (
          <ExposureRoute
            route={{ ...route, id: "live" }}
            primary
            onFix={() => {
              const t = performance.now();
              setNow(t);
              setFixedAt(t);
            }}
          />
        ) : null}
      </Tray>
    </div>
  );
}

const offsets = { idle: -1, waiting: 1, dialing: pairingTimes.dialing, paired: pairingTimes.paired, choosing: pairingTimes.choosing } as const;
const pairingAt = (stage: keyof typeof offsets): PairingView => at(offsets[stage], [pair]).pairing;
const stages = (): readonly { name: string; view: PairingView }[] => [
  { name: "Idle", view: pairingAt("idle") },
  { name: "Waiting · alive", view: pairingAt("waiting") },
  { name: "Dialing · alive", view: pairingAt("dialing") },
  { name: "Paired · precious, once", view: pairingAt("paired") },
  { name: "Role Groups", view: pairingAt("choosing") },
];

const live = ["idle", "waiting", "dialing", "paired", "choosing"] as const;
type LiveStage = (typeof live)[number];
const holds: Record<LiveStage, number | null> = { idle: null, waiting: 3200, dialing: 2400, paired: 2200, choosing: null };

function LivePairing(): ReactNode {
  const [stage, setStage] = useState<LiveStage>("idle");
  useEffect(() => {
    const hold = holds[stage];
    if (hold === null) return;
    const next = live[live.indexOf(stage) + 1] ?? "idle";
    const id = setTimeout(() => setStage(next), hold);
    return () => clearTimeout(id);
  }, [stage]);
  const view = pairingAt(stage);
  return <PairingCard copy={pairingCopy} view={view} onStart={() => setStage("waiting")} onChoose={() => setStage("idle")} />;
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

function NodesSection(): ReactNode {
  const [fixtures] = useState(() => ({ standings: standings(), routes: routeStates(), stages: stages() }));
  return (
    <div className="fd">
      <Block title="Node roster" note="One row per Node. The lamp carries the standing, the second line says what the Node is doing right now.">
        <NodeRoster copy={{ ...rosterCopy, title: "Standings" }} nodes={fixtures.standings} />
      </Block>
      <Block title="The offline story" note="Step through the story. Lamps change colour without a pulse, the Covering chip grows onto home, the notice opens in place.">
        <LiveRoster />
      </Block>
      <Block title="Exposure route" note="A route open to the internet without TLS keeps a red mark, says what is at risk and offers the fix. Nothing glows.">
        <Tray title="Route states" count={`${fixtures.routes.length} states`}>
          {fixtures.routes.map((r) => (
            <ExposureRoute key={r.id} route={r} onFix={() => {}} />
          ))}
        </Tray>
        <div className="kn-gap">
          <LiveRoute />
        </div>
      </Block>
      <Block title="Pairing card" note="Alive while it waits, precious once on paired, then the same card becomes the Role Group picker.">
        <div className="kn-cards">
          {fixtures.stages.map((s) => (
            <figure key={s.name} className="kn-card">
              <PairingCard copy={pairingCopy} view={s.view} onStart={() => {}} onChoose={() => {}} />
              <figcaption>{s.name}</figcaption>
            </figure>
          ))}
          <figure className="kn-card">
            <LivePairing />
            <figcaption>Live · press Create join code</figcaption>
          </figure>
        </div>
      </Block>
    </div>
  );
}

export const section: KitSection = {
  id: "nodes",
  title: "Nodes",
  description: "Roster, exposure route and pairing card. Pairing is the one place precious light plays.",
  order: 70,
  Component: NodesSection,
};
