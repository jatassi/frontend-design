import { describe, expect, it } from "vitest";
import { stopRank } from "./grabs";
import { keepUnchanged } from "./share";
import { ids, storyGrabs } from "./story";
import {
  seconds as s,
  type Action,
  type GrabId,
  type NodeStanding,
  type ReleaseId,
  type RequestId,
  type SearchId,
  type World,
  type WorkId,
} from "./types";
import { worldAt } from "./world";

const times = Array.from({ length: 561 }, (_, i) => i * 0.25);
const sodium = "sodium-nights" as WorkId;

const open: Action = { type: "openSearch", work: sodium, season: 1, at: s(15) };
const pairing: Action = { type: "startPairing", at: s(30) };
const everything: readonly Action[] = [
  { type: "blocklist", grab: ids.northOfEmber, at: s(3) },
  { type: "searchAgain", grab: ids.northOfEmber, at: s(5) },
  { type: "approve", request: ids.harbourWeather, at: s(10) },
  { type: "deny", request: ids.ninthLamp, reason: "Already on the shelf as a disc.", at: s(11) },
  open,
  { type: "grab", search: "search-4" as SearchId, releases: ["search-4-d", "search-4-e"] as ReleaseId[], at: s(21) },
  { type: "approve", request: ids.paperLanterns, at: s(25) },
  pairing,
  { type: "fixTls", route: ids.seedboxUi, at: s(33) },
  { type: "chooseRoles", groups: ["Acquire", "Process"], at: s(50) },
  { type: "openSearch", work: "orchard-line" as WorkId, season: null, at: s(70) },
];
const logs: readonly [string, readonly Action[]][] = [
  ["the story alone", []],
  ["every action", everything],
];

const metTotal = (w: World): number =>
  w.works.reduce(
    (n, work) =>
      n +
      (work.kind === "movie"
        ? work.cells.filter((c) => c.state === "met").length
        : work.seasons.reduce((m, season) => m + season.met, 0)),
    0,
  );

describe("worldAt", () => {
  it.each(logs)("gives the same world for the same moment, with %s", (_name, log) => {
    for (const t of [0, 7.3, 42, 60.5, 95, 139]) expect(JSON.stringify(worldAt(t, log))).toBe(JSON.stringify(worldAt(t, [...log])));
  });

  it.each(logs)("only moves each grab forward through its stops, with %s", (_name, log) => {
    const runs = new Map<GrabId, { rank: number; failed: boolean }[]>();
    for (const t of times)
      for (const g of worldAt(t, log).grabs) {
        const run = runs.get(g.id) ?? [];
        run.push({ rank: stopRank(g.stop), failed: g.stage.stage === "failed" });
        runs.set(g.id, run);
      }
    for (const [id, run] of runs) {
      let previous = -1;
      let afterFailure = false;
      for (const step of run) {
        if (step.failed) {
          afterFailure = true;
          continue;
        }
        if (afterFailure) {
          expect(step.rank, `${id} retries from Searching`).toBe(0);
          previous = 0;
          afterFailure = false;
          continue;
        }
        expect(step.rank, `${id} moved back`).toBeGreaterThanOrEqual(previous);
        previous = step.rank;
      }
    }
  });

  it.each(logs)("names the Node a grab will download on while it searches or waits, with %s", (_name, log) => {
    const runs = new Map<GrabId, { stage: string; node: string }[]>();
    for (const t of times)
      for (const g of worldAt(t, log).grabs) runs.set(g.id, [...(runs.get(g.id) ?? []), { stage: g.stage.stage, node: g.node }]);
    for (const [id, run] of runs)
      run.forEach((step, i) => {
        if (step.stage !== "searching" && step.stage !== "waiting") return;
        const next = run.slice(i).find((s) => s.stage !== "searching" && s.stage !== "waiting");
        if (next?.stage === "downloading") expect(step.node, `${id} at step ${i}`).toBe(next.node);
      });
  });

  it.each(logs)("never loses a met file, with %s", (_name, log) => {
    let previous = 0;
    for (const t of times) {
      const met = metTotal(worldAt(t, log));
      expect(met, `at ${t}`).toBeGreaterThanOrEqual(previous);
      previous = met;
    }
  });

  it.each(logs)("moves each Node's standing only along allowed steps, with %s", (_name, log) => {
    const allowed = new Set<string>([
      "online>reconnecting",
      "online>restarting",
      "restarting>online",
      "reconnecting>online",
      "reconnecting>offline",
      "offline>reconnecting",
      "offline>lapsed",
      "lapsed>reconnecting",
    ]);
    const runs = new Map<string, NodeStanding[]>();
    for (const t of times)
      for (const n of worldAt(t, log).nodes) {
        const run = runs.get(n.id) ?? [];
        if (run.at(-1) !== n.standing) run.push(n.standing);
        runs.set(n.id, run);
      }
    for (const [id, run] of runs)
      for (let i = 1; i < run.length; i++) expect(allowed.has(`${run[i - 1]}>${run[i]}`), `${id}: ${run.join(" > ")}`).toBe(true);
    expect(runs.get("seedbox")).toEqual(["online", "reconnecting", "offline", "lapsed", "reconnecting", "online"]);
  });
});

const storyIds = new Set<string>(storyGrabs.map((g) => g.id));

function background(w: World, touched: { grabs?: readonly string[]; works?: readonly string[]; requests?: readonly string[]; routes?: boolean; search?: boolean; pairing?: boolean }) {
  return {
    grabs: w.grabs.filter((g) => storyIds.has(g.id) && !touched.grabs?.includes(g.id)),
    works: w.works.filter((x) => !touched.works?.includes(x.id)),
    requests: w.requests.filter((r) => !touched.requests?.includes(r.id)),
    nodes: w.nodes.filter((n) => n.id !== "den").map((n) => ({ id: n.id, standing: n.standing, line: n.line, roles: n.roles })),
    routes: touched.routes ? [] : w.routes,
    health: w.health,
    search: touched.search ? null : w.search,
    pairing: touched.pairing ? null : w.pairing,
  };
}

const harbour = "harbour-weather";
const actionTable: readonly [string, readonly Action[], Action, Parameters<typeof background>[1]][] = [
  ["searchAgain", [], { type: "searchAgain", grab: ids.northOfEmber, at: s(5) }, { grabs: [ids.northOfEmber], works: ["north-of-ember"] }],
  ["blocklist", [], { type: "blocklist", grab: ids.northOfEmber, at: s(8) }, { grabs: [ids.northOfEmber] }],
  ["approve", [], { type: "approve", request: ids.harbourWeather, at: s(10) }, { works: [harbour], requests: [ids.harbourWeather] }],
  ["deny", [], { type: "deny", request: ids.ninthLamp, reason: "Not this one.", at: s(11) }, { requests: [ids.ninthLamp] }],
  ["approve a later Request", [], { type: "approve", request: ids.paperLanterns, at: s(62) }, { works: ["paper-lanterns"], requests: [ids.paperLanterns] }],
  ["openSearch", [], open, { search: true }],
  ["grab", [open], { type: "grab", search: "search-0" as SearchId, releases: ["search-0-d", "search-0-e"] as ReleaseId[], at: s(21) }, { search: true, works: [sodium] }],
  ["startPairing", [], pairing, { pairing: true }],
  ["chooseRoles", [pairing], { type: "chooseRoles", groups: ["Store"], at: s(47) }, { pairing: true }],
  ["fixTls", [], { type: "fixTls", route: ids.seedboxUi, at: s(33) }, { routes: true }],
];

describe("actions", () => {
  it.each(actionTable)("%s starts at its own time and leaves the story alone", (_name, prior, action, touched) => {
    let changed = false;
    for (const t of times) {
      const before = worldAt(t, prior);
      const after = worldAt(t, [...prior, action]);
      if (t < action.at) expect(after, `at ${t}`).toEqual(before);
      else {
        expect(background(after, touched), `at ${t}`).toEqual(background(before, touched));
        changed ||= JSON.stringify(after) !== JSON.stringify(before);
      }
    }
    expect(changed).toBe(true);
  });

  it.each([
    ["approving before the Request exists", { type: "approve", request: ids.paperLanterns, at: s(10) }],
    ["choosing roles before pairing", { type: "chooseRoles", groups: ["Store"], at: s(10) }],
    ["searching again on a grab that has not failed", { type: "searchAgain", grab: ids.lowTide, at: s(5) }],
    ["grabbing from a search that was never opened", { type: "grab", search: "search-9" as SearchId, releases: [] as ReleaseId[], at: s(5) }],
    ["approving a Request that does not exist", { type: "approve", request: "request-none" as RequestId, at: s(5) }],
  ] as const)("ignores %s", (_name, action) => {
    for (const t of [0, 12, 40, 90]) expect(worldAt(t, [action])).toEqual(worldAt(t, []));
  });
});

const grab = (w: World, id: string) => w.grabs.find((g) => g.id === id);
const work = (w: World, id: string) => w.works.find((x) => x.id === id);
const node = (w: World, id: string) => w.nodes.find((n) => n.id === id);
const seasonTally = (w: World, id: string, season: number) => {
  const x = work(w, id);
  return x?.kind === "series" ? x.seasons.find((z) => z.number === season)?.tally : undefined;
};
const pending = (w: World) => w.requests.filter((r) => r.stage === "pending").map((r) => r.title);
const ltc = "low-tide-country";

describe("the story", () => {
  it.each([
    [0, "Low Tide Country downloading on seedbox", (w: World) => [grab(w, ids.lowTide)?.stage.stage, grab(w, ids.lowTide)?.node], ["downloading", "seedbox"]],
    [0, "Low Tide Country at 34%", (w: World) => grab(w, ids.lowTide)?.line.startsWith("34% · "), true],
    [0, "The Long Orbit importing", (w: World) => grab(w, ids.longOrbit)?.line, "Importing 3 of 6 episodes"],
    [0, "Glasswater converting on home", (w: World) => grab(w, ids.glasswater)?.line.startsWith("Converting on home · "), true],
    [0, "North of Ember failed at Import", (w: World) => grab(w, ids.northOfEmber)?.line, "Failed at Import"],
    [0, "the failure's window", (w: World) => { const st = grab(w, ids.northOfEmber)?.stage; return st?.stage === "failed" ? [st.cause, st.window] : null; }, ["The file name has no episode number.", "2 Grabs failed for this file today."]],
    [0, "two pending Requests", pending, ["Harbour Weather", "The Ninth Lamp"]],
    [0, "the seedbox Web UI without TLS", (w: World) => w.routes.filter((r) => r.dangerous).map((r) => [r.path, r.line]), [["seedbox:8080 → Relay → Internet", "TLS off"]]],
    [0, "the status sentence", (w: World) => w.summary.status, "3 jobs moving · 1 failure · 2 waiting for you"],
    [0, "a full, a landing and an unreleased season", (w: World) => [1, 2, 3].map((n) => seasonTally(w, ltc, n)), ["8 of 8 met", "0 of 10 met", "Available on 14 Mar 2027"]],
    [0, "one Work without artwork", (w: World) => w.works.filter((x) => x.art === null).map((x) => x.title), ["Quiet Arithmetic"]],
    [12, "The Long Orbit imported", (w: World) => grab(w, ids.longOrbit)?.line, "Imported in WEBDL-1080p · just now"],
    [30, "Glasswater paused", (w: World) => grab(w, ids.glasswater)?.line, "Paused while Living room Plex transcodes on home."],
    [30, "Low Tide Country transferring to nas", (w: World) => node(w, "nas")?.traffic.startsWith("Receiving Low Tide Country from seedbox at "), true],
    [42, "Low Tide Country importing", (w: World) => grab(w, ids.lowTide)?.line, "Importing 6 of 10 episodes"],
    [42, "the season filling in", (w: World) => seasonTally(w, ltc, 2), "6 of 10 met"],
    [42, "a third Request", pending, ["Harbour Weather", "The Ninth Lamp", "Paper Lanterns"]],
    [42, "Salt and Signal downloading", (w: World) => grab(w, ids.saltAndSignal)?.stage.stage, "downloading"],
    [60, "seedbox offline", (w: World) => [node(w, "seedbox")?.word, w.summary.nodes], ["Offline", "seedbox is offline."]],
    [60, "Salt and Signal waiting", (w: World) => grab(w, ids.saltAndSignal)?.line, "Waiting for seedbox to come back."],
    [60, "Glasswater's 1080p met", (w: World) => { const x = work(w, "glasswater"); return x?.kind === "movie" ? x.cells.map((c) => c.state) : null; }, ["met", "met"]],
    [60, "Low Tide Country Season 2 complete", (w: World) => [seasonTally(w, ltc, 2), grab(w, ids.lowTide)?.stage.stage], ["10 of 10 met", "imported"]],
    [60, "a Nodes warning", (w: World) => [w.summary.health, w.health.map((h) => h.category)], ["warning", ["Nodes"]]],
    [80, "seedbox offline too long", (w: World) => [node(w, "seedbox")?.word, node(w, "seedbox")?.line], ["Offline too long", "Offline since 9:31 PM"]],
    [80, "a Nodes error", (w: World) => w.summary.health, "error"],
    [80, "home covering", (w: World) => node(w, "home")?.roles.filter((r) => r.state === "covering").map((r) => r.word), ["Covering seedbox's Searching"]],
    [95, "every Node back", (w: World) => w.summary.nodes, "All 3 Nodes are online."],
    [95, "Health clear", (w: World) => [w.summary.health, w.health.length], ["none", 0]],
    [95, "Salt and Signal imported", (w: World) => grab(w, ids.saltAndSignal)?.stage.stage, "imported"],
    [95, "nothing moving but the failure and Requests", (w: World) => w.summary.status, "1 failure · 3 waiting for you"],
  ] as const)("at %s has %s", (t, _fact, read, expected) => {
    expect(read(worldAt(t, []))).toEqual(expected);
  });
});

describe("keepUnchanged", () => {
  it("keeps the identity of what did not change between ticks", () => {
    const a = worldAt(10, []);
    const fresh = worldAt(10.25, []);
    const b = keepUnchanged(a, fresh);
    expect(b).toEqual(fresh);
    expect(b.routes).toBe(a.routes);
    expect(work(b, "fieldnotes")).toBe(work(a, "fieldnotes"));
    expect(b.grabs).not.toBe(a.grabs);
    expect(keepUnchanged(a, worldAt(10, []))).toBe(a);
  });
});
