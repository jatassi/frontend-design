import { describe, expect, it } from "vitest";
import { pairingTimes, seconds as s, storyIds, tlsTakes, worldAt, type Action } from "../world";
import { nodesView, type NodesView } from "./nodes";

const start = 20;
const pair: Action = { type: "startPairing", at: s(start) };
const choose: Action = { type: "chooseRoles", groups: ["Store"], at: s(start + pairingTimes.choosing + 2) };
const fix: Action = { type: "fixTls", route: storyIds.seedboxUi, at: s(start) };

function facts(v: NodesView) {
  const row = (id: string) => v.roster.find((r) => r.id === id);
  const seedbox = row("seedbox");
  const home = row("home");
  return {
    nodes: v.roster.map((r) => r.id),
    seedbox: seedbox?.standing,
    notice: seedbox?.notice?.level ?? null,
    covered: seedbox?.roles.filter((r) => r.state === "covered").map((r) => r.key) ?? [],
    covering: home?.roles.filter((r) => r.state === "covering").length ?? 0,
    exposure: v.routes.find((r) => r.id === storyIds.seedboxUi)?.state,
    safeRoutes: v.routes.filter((r) => r.state === "safe").length,
    pairing: v.pairing.stage,
  };
}

type Facts = Partial<ReturnType<typeof facts>>;

const quiet: Facts = { nodes: ["home", "seedbox", "nas"], seedbox: "online", notice: null, covered: [], covering: 0, exposure: "exposed", safeRoutes: 2, pairing: "idle" };

const cases: readonly [string, number, readonly Action[], Facts][] = [
  ["the quiet start", 12, [], quiet],
  ["seedbox reconnecting", 57, [], { seedbox: "reconnecting", notice: null, covering: 0 }],
  ["seedbox offline", 62, [], { seedbox: "offline", notice: "warning", covered: [], covering: 0 }],
  ["seedbox offline too long, home covering", 80, [], { seedbox: "lapsed", notice: "error", covered: ["Searching"], covering: 1 }],
  ["seedbox back", 95, [], quiet],
  ["TLS being fixed", start + tlsTakes - 1, [fix], { exposure: "fixing", safeRoutes: 2 }],
  ["TLS fixed", start + tlsTakes, [fix], { exposure: "safe", safeRoutes: 3 }],
  ["waiting for a Node", start + 1, [pair], { pairing: "waiting" }],
  ["dialing the Node", start + pairingTimes.dialing, [pair], { pairing: "dialing" }],
  ["the Node paired", start + pairingTimes.paired, [pair], { pairing: "paired" }],
  ["choosing Role Groups", start + pairingTimes.choosing, [pair], { pairing: "choosing", nodes: ["home", "seedbox", "nas"] }],
  ["the Node added", start + pairingTimes.choosing + 2, [pair, choose], { pairing: "idle", nodes: ["home", "seedbox", "nas", "den"] }],
];

describe("nodesView", () => {
  it.each(cases)("maps %s", (_name, t, actions, expected) => {
    expect(facts(nodesView(worldAt(t, actions)))).toMatchObject(expected);
  });

  it("gives the added Node exactly the Roles of its chosen groups", () => {
    const den = nodesView(worldAt(start + pairingTimes.choosing + 2, [pair, choose])).roster.find((r) => r.id === "den");
    expect(den?.roles.map((r) => r.key)).toEqual(["Storage"]);
  });

  it("never repeats a Node's standing word in its line, at any time", () => {
    const rows = Array.from({ length: 201 }, (_, i) => nodesView(worldAt(i * 0.5, [pair, fix])).roster).flat();
    const repeated = rows.filter((r) => r.line.toLowerCase().startsWith(r.word.toLowerCase()) || r.activity.length === 0);
    expect(repeated).toEqual([]);
  });
});
