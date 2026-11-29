import { describe, expect, it } from "vitest";
import { seconds as s, worldAt, type Action, type ReleaseId, type SearchId, type Work, type WorkId } from "../world";
import { autoSearch, cellWord, heroView, inFilter, openGrabs, planView, posterView, searchLabel, seasonViews } from "./work";

const work = (t: number, id: string, actions: readonly Action[] = []): Work => {
  const found = worldAt(t, actions).works.find((w) => w.id === id);
  if (!found) throw new Error(`No Work ${id}.`);
  return found;
};

const season = (w: Work, n: number, monitoring: ReadonlyMap<number, boolean> = new Map()) => {
  const found = seasonViews(w, monitoring).find((v) => v.number === n);
  if (!found) throw new Error(`No season ${n}.`);
  return found;
};

describe("cellWord", () => {
  it.each([
    ["downloading", 0.624, true, "Downloading 62%"],
    ["converting", 0.891, true, "Converting 89%"],
    ["importing", undefined, true, "Importing"],
    ["missing", undefined, true, "Missing"],
    ["upgradable", undefined, true, "Upgrade available"],
    ["met", undefined, false, "Not monitored"],
    ["downloading", 0.4, false, "Not monitored"],
  ] as const)("%s at %s, monitored %s, reads %s", (state, progress, monitored, expected) => {
    expect(cellWord(state, progress, monitored)).toBe(expected);
  });
});

describe("seasonViews", () => {
  it.each([
    ["a pack mid-import", work(42, "low-tide-country"), 2, new Map(), "6 of 10 met", true],
    ["a season not out yet", work(42, "low-tide-country"), 3, new Map(), "Available on 14 Mar 2027", true],
    ["a season with one unmonitored episode", work(0, "winter-relay"), 1, new Map(), "6 of 8 met", true],
    ["a season switched off", work(0, "low-tide-country"), 1, new Map([[1, false]]), "Not monitored", false],
    ["a season the world never monitored", work(0, "fieldnotes"), 1, new Map(), "Not monitored", false],
    ["that season switched on", work(0, "fieldnotes"), 1, new Map([[1, true]]), "6 of 6 met", true],
  ] as const)("tallies %s", (_name, w, n, monitoring, tally, monitored) => {
    const v = season(w, n, monitoring);
    expect(v.tally).toBe(tally);
    expect(v.monitored).toBe(monitored);
  });

  it("dims every cell of a season switched off", () => {
    const v = season(work(0, "low-tide-country"), 1, new Map([[1, false]]));
    expect(v.cells.map((c) => [c.monitored, c.word])).toEqual(Array(8).fill([false, "Not monitored"]));
  });

  it("gives every episode a strip cell and a row in air order", () => {
    const v = season(work(42, "low-tide-country"), 2);
    expect(v.cells.map((c) => c.code)).toEqual(v.rows.map((r) => r.code));
    expect(v.cells.map((c) => c.status)).toEqual([...Array(6).fill("met"), ...Array(4).fill("importing")]);
  });

  it("shows a movie as one section of Target cells", () => {
    const [targets, ...rest] = seasonViews(work(0, "glasswater"), new Map());
    expect(rest).toEqual([]);
    expect(targets?.cells.map((c) => [c.code, c.status])).toEqual([
      ["2160p", "met"],
      ["1080p", "converting"],
    ]);
  });
});

describe("posterView", () => {
  it.each([
    ["a pack downloading", "low-tide-country", 0, "downloading", "Downloading 34%", "Low Tide Country, 2022, Downloading 34%, 8 of 18 met"],
    ["a pack importing", "low-tide-country", 42, "importing", "4 importing", "Low Tide Country, 2022, 4 importing, 14 of 18 met"],
    ["a series with nothing left to want", "low-tide-country", 60, "complete", null, "Low Tide Country, 2022, Complete"],
    ["a movie converting one Target", "glasswater", 0, "converting", "Converting 61%", "Glasswater, 2023, Converting 61%"],
    ["one failed episode", "north-of-ember", 42, "failed", "1 failed", "North of Ember, 2021, 1 failed, 17 of 18 met"],
    ["a movie downloading with no reading", "salt-and-signal", 60, "downloading", "Downloading", "Salt and Signal, 2024, Downloading"],
    ["a movie with nothing", "paper-lanterns", 42, "missing", "Missing", "Paper Lanterns, 2025, Missing"],
    ["a series with nothing", "harbour-weather", 42, "missing", "Missing", "Harbour Weather, 2025, Missing, 0 of 8 met"],
    ["a series partly met", "sodium-nights", 42, "missing", "5 missing", "Sodium Nights, 2023, 5 missing, 3 of 8 met"],
    ["an upgrade, which needs nothing", "cobalt-hours", 42, "complete", null, "Cobalt Hours, 2021, Complete, 1 upgrade available"],
  ] as const)("reads %s", (_name, id, t, tone, line, label) => {
    const v = posterView(work(t, id));
    expect([v.tone, v.line, v.label]).toEqual([tone, line, label]);
  });

  it("splits every Work into met, moving, failed and wanted shares that never pass one", () => {
    for (const t of [0, 12, 30, 42, 60, 95])
      for (const w of worldAt(t, []).works) {
        const v = posterView(w);
        const shares = [v.met, v.moving, v.failed];
        expect(shares.every((s) => s >= 0 && s <= 1)).toBe(true);
        expect(v.met + v.moving + v.failed).toBeLessThanOrEqual(1 + 1e-9);
        expect(v.met === 1).toBe(v.tone === "complete");
        expect(v.line === null).toBe(v.tone === "complete");
        expect(v.progress !== null).toBe(v.line?.endsWith("%") ?? false);
      }
  });
});

describe("heroView", () => {
  it.each([
    ["north-of-ember", 0, true, [{ label: "Failed 1", tone: "bad" }, { label: "Ended" }]],
    ["low-tide-country", 12, false, [{ label: "8 of 18 met" }, { label: "Downloading 10 episodes", tone: "run" }, { label: "Continuing" }]],
    ["glasswater", 12, false, [{ label: "Converting" }, { label: "Converting", tone: "info" }]],
    ["low-tide-country", 42, false, [{ label: "14 of 18 met" }, { label: "Importing 4 episodes", tone: "run" }, { label: "Continuing" }]],
    ["low-tide-country", 95, false, [{ label: "18 of 18 met" }, { label: "Continuing" }]],
  ] as const)("%s at %s", (id, t, failed, chips) => {
    const v = heroView(work(t, id));
    expect(v.failed).toBe(failed);
    expect(v.chips).toEqual(chips);
  });
});

describe("inFilter", () => {
  it("puts every Work in exactly one of Wanted and Met", () => {
    for (const t of [0, 42, 95])
      for (const w of worldAt(t, []).works) {
        expect(inFilter(w, "all")).toBe(true);
        expect(Number(inFilter(w, "wanted")) + Number(inFilter(w, "met"))).toBe(1);
      }
  });
});

const sodium = "sodium-nights" as WorkId;
const open: Action = { type: "openSearch", work: sodium, season: 1, at: s(10) };

describe("planView and the Search button", () => {
  it.each([
    ["before any Indexer answers", 10.5, [open], "streaming", "Searching 0 of 4"],
    ["while Indexers answer", 12, [open], "streaming", "Searching 2 of 4"],
    ["once all have answered", 15, [open], "settled", "Searching 4 of 4"],
  ] as const)("%s", (_name, t, actions, status, label) => {
    const run = worldAt(t, actions).search;
    expect(run?.status).toBe(status);
    expect(searchLabel(autoSearch(run ?? null))).toBe(label);
  });

  it("explains every Release it would not grab", () => {
    const run = worldAt(15, [open]).search;
    if (!run) throw new Error("No search.");
    const plan = planView(run);
    expect(plan.picks.length).toBeGreaterThan(0);
    expect(plan.picks.every((r) => r.why !== undefined && r.fills === "Fills 1080p")).toBe(true);
    expect(plan.others.every((r) => r.verdict !== undefined)).toBe(true);
    expect(plan.others.filter((r) => r.refused).map((r) => r.verdict)).toContain("Score -5 is below the minimum of 0 at HD.");
    expect(plan.button).toBe(`Grab ${plan.picks.length}`);
  });

  it("reads Grabbed once the picks are grabbed", () => {
    const run = worldAt(15, [open]).search;
    if (!run) throw new Error("No search.");
    const picks = run.releases.filter((r) => r.chosen).map((r) => r.id);
    const grab: Action = { type: "grab", search: run.id as SearchId, releases: picks as ReleaseId[], at: s(15) };
    const after = worldAt(17, [open, grab]).search;
    expect(after?.status).toBe("grabbed");
    expect(searchLabel(autoSearch(after ?? null))).toBe(`Grabbed ${picks.length} ${picks.length === 1 ? "release" : "releases"}`);
  });

  it("reads Found nothing acceptable when nothing fits", () => {
    const met: Action = { type: "openSearch", work: "little-apogee" as WorkId, season: null, at: s(10) };
    expect(searchLabel(autoSearch(worldAt(15, [met]).search ?? null))).toBe("Found nothing acceptable");
  });
});

describe("openGrabs", () => {
  const ember = "north-of-ember" as WorkId;
  const search: Action = { type: "openSearch", work: ember, season: 1, at: s(10) };
  const regrab = (): Action => {
    const run = worldAt(15, [search]).search;
    if (!run) throw new Error("No search.");
    return { type: "grab", search: run.id as SearchId, releases: run.releases.filter((r) => r.chosen).map((r) => r.id) as ReleaseId[], at: s(15) };
  };
  const stages = (t: number, actions: readonly Action[]): string[] => openGrabs(worldAt(t, actions).grabs, ember).map((g) => g.stage.stage);

  it.each([
    ["keeps a failed Grab nothing has replaced", 14, false, ["failed"]],
    ["drops a failed Grab once a later Grab covers its episode", 120, true, []],
  ] as const)("%s", (_name, t, grabbed, expected) => {
    expect(stages(t, grabbed ? [search, regrab()] : [search])).toEqual(expected);
  });
});
