import { useEffect, useState, type ReactNode } from "react";
import { Button, Dialog, DialogBody, DialogContent, DialogTitle, DialogTrigger, Field, IconButton, Input, Segmented, Tray } from "@jatassi/kit";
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

type Wanted = "folded" | "untested" | "unreachable" | "relayed";

const reachable = { word: "Reachable", definition: "Players outside your home can connect to it." };

const wanted = (shape: Wanted): ExposureView => ({
  id: `plex-${shape}`,
  title: "Plex on tower",
  kind:
    shape === "relayed"
      ? { label: "Through a relay", definition: "Players connect to a Node outside your home, which forwards them home." }
      : { label: "Direct", definition: "Players connect straight to your home." },
  hops:
    shape === "relayed"
      ? [
          { label: "Player", status: "ok", result: "Passes" },
          { label: "DNS", status: "ok", result: "Passes" },
          { label: "Relay", status: "bad", result: "Fails" },
          { label: "TLS", note: "not reached" },
          { label: "Connection", note: "not reached" },
          { label: "Origin", note: "not reached" },
          { label: "Media Server", note: "not reached" },
        ]
      : shape === "unreachable"
      ? [
          { label: "Player", status: "ok", result: "Passes" },
          { label: "Router", status: "warn", result: "Fails", note: "port closed" },
          { label: "tower:32400", note: "not reached" },
        ]
      : [
          { label: "Player", status: "ok", result: "Passes" },
          { label: "Router", status: "ok", result: "Passes" },
          { label: "tower:32400", note: "not tested" },
        ],
  path: "Hops of Plex on tower",
  state: shape === "unreachable" || shape === "relayed" ? "unreachable" : "reachable",
  severity: shape === "relayed" ? "bad" : "warn",
  folded: shape === "folded",
  ...(shape === "untested" ? { untested: { label: "Not tested", definition: "No Node outside your home has connected to it yet, so SlipStream can't confirm what players see." } } : {}),
  verdict: shape === "relayed" ? "Needs a relay" : shape === "unreachable" ? "Fixable" : reachable.word,
  definition:
    shape === "relayed"
      ? "Your home network can't accept connections from outside, so players need a Node outside your home to forward them."
      : shape === "unreachable"
        ? "One change on your side lets players outside your home connect to it."
        : reachable.definition,
  risk: "The router doesn't forward port 32400 to tower, so players outside your home can't connect.",
});

const wantedShapes: readonly Wanted[] = ["folded", "untested", "unreachable", "relayed"];

function WantedRoutes(): ReactNode {
  const [selected, setSelected] = useState<{ route: string; hop: number } | null>(null);
  return (
    <Tray title="Wanted routes" count={`${wantedShapes.length} states`}>
      {wantedShapes.map((shape) => {
        const route = wanted(shape);
        return (
          <ExposureRoute
            key={route.id}
            id={`route-${route.id}`}
            route={route}
            selectedHop={selected?.route === route.id ? selected.hop : undefined}
            onSelectHop={(hop) => setSelected({ route: route.id, hop })}
            actions={<IconButton icon="more" label={`${route.title} actions`} />}
            detail={shape === "untested" ? <p>Public address plex.example.com:32400 · IPv4 and IPv6</p> : undefined}
          />
        );
      })}
      <ExposureRoute
        id="route-jellyfin"
        route={{ id: "jellyfin", title: "Jellyfin on den", hops: [], path: "Hops of Jellyfin on den", state: "unchecked" }}
        actions={<IconButton icon="more" label="Jellyfin on den actions" />}
        detail={<p>Not checked yet.</p>}
      />
    </Tray>
  );
}

const joinCode = "SLJ1-7QK4M2XD-9FHT3WRB-QX741BZP-2N8C";
const dialogWaiting: PairingView = {
  stage: "waiting",
  code: joinCode,
  expires: "Expires in 10 min. Each code works for one Node.",
  line: "Waiting for the new Node to pair",
  ways: {
    label: "Ways to use the code",
    items: [
      { title: "First-run page.", text: "Open the new Node in a browser, choose Join an existing SlipStream and paste the code there." },
      { title: "Host command.", text: "On the new Node, run:", command: `slipstream join ${joinCode}` },
      { title: "Docker.", text: "Give the container this variable on its first start:", command: `SLIPSTREAM_JOIN_CODE=${joinCode}` },
    ],
  },
};

const firstCodes = [
  { id: "now", title: "This code", meta: "Made 14:10 · Expires 14:20", revoke: "Revoke this code" },
  { id: "old", title: "Made 14:02", meta: "Expires 14:12", revoke: "Revoke the code made at 14:02" },
];

type DialogStage = "waiting" | "loading" | "unshown" | "expired" | "revoked";
const dialogStages: readonly { value: DialogStage; label: string }[] = [
  { value: "waiting", label: "Waiting" },
  { value: "loading", label: "Loading" },
  { value: "unshown", label: "Unshown" },
  { value: "expired", label: "Expired" },
  { value: "revoked", label: "Revoked" },
];
const dialogViews: Record<DialogStage, PairingView> = {
  waiting: dialogWaiting,
  loading: { stage: "loading", line: "Loading the Join Code" },
  unshown: { stage: "unshown", line: "SlipStream shows a Join Code only once, when you make it. This one still works for 8 min. If you don't have it, make a new one.", renew: "New Join Code" },
  expired: { stage: "expired", line: "This Join Code expired before a Node used it.", renew: "New Join Code" },
  revoked: { stage: "revoked", line: "This Join Code was revoked, so no Node can use it.", renew: "New Join Code" },
};

function PairingDialog(): ReactNode {
  const [codes, setCodes] = useState(firstCodes);
  const [stage, setStage] = useState<DialogStage>("waiting");
  return (
    <Dialog onOpenChange={(open) => (open ? setCodes(firstCodes) : undefined)}>
      <div className="kn-controls">
        <Segmented options={dialogStages} value={stage} onValueChange={setStage} size="sm" aria-label="Dialog stage" />
        <DialogTrigger render={<Button icon="plus">Add a Node</Button>} />
      </div>
      <DialogContent size="wide">
        <DialogTitle>Add a Node</DialogTitle>
        <DialogBody>
          <PairingCard
            variant="plain"
            copy={pairingCopy}
            view={dialogViews[stage]}
            onStart={() => new Promise<void>((done) => setTimeout(done, 600)).then(() => setStage("waiting"))}
            openCodes={{
              title: "Open Join Codes",
              revoke: "Revoke",
              codes,
              onRevoke: (id) => new Promise<void>((done) => setTimeout(done, 600)).then(() => setCodes((all) => all.filter((c) => c.id !== id))),
            }}
            address={{
              ask: "The new Node can't reach tower?",
              content: (
                <Field label="Node address" help="The new Node prints it when it can't reach tower. It starts with SLN1.">
                  <Input autoComplete="off" spellCheck={false} />
                </Field>
              ),
            }}
          />
        </DialogBody>
      </DialogContent>
    </Dialog>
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
      <Block title="Wanted route" note="A route that should be reachable folds to one line once it works and was tested, reads neutral with a Not tested chip until then, and amber or red when it fails. Each hop is a button for an inspector, and the kind, verdict and chip open their definitions.">
        <WantedRoutes />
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
      <Block title="Pairing in a dialog" note="The plain variant has no card and no light, so it sits in a dialog: the ways to use the code, the open codes to revoke and a Node address.">
        <PairingDialog />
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
