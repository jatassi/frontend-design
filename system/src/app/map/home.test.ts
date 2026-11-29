import { describe, expect, it } from "vitest";
import type { SegmentState } from "../../kit/features/journey";
import { ids } from "../world/story";
import { seconds as s, type Action, type GrabId } from "../world/types";
import { worldAt } from "../world/world";
import { homeView, holds, trackOf } from "./home";

type SegmentStateProbe = SegmentState | "waiting";

const apogee = "grab-little-apogee";
const relay = "grab-winter-relay-s01e06";

const approveHarbour: Action = { type: "approve", request: ids.harbourWeather, at: s(5) };
const retryEmber: Action = { type: "searchAgain", grab: ids.northOfEmber, at: s(5) };
const denyLamp: Action = { type: "deny", request: ids.ninthLamp, reason: "Already in the library in 2160p.", at: s(5) };

const keys = (items: readonly { view: { key: string } }[]): string[] => items.map((i) => i.view.key);

describe("homeView trays", () => {
  const moments: readonly { name: string; t: number; actions: readonly Action[]; needs: string[]; jobs: string[]; recent: string[] }[] = [
    {
      name: "the opening",
      t: 0,
      actions: [],
      needs: [ids.northOfEmber, ids.ninthLamp, ids.harbourWeather],
      jobs: [ids.lowTide, ids.longOrbit, ids.glasswater],
      recent: [apogee, relay],
    },
    {
      name: "The Long Orbit holds in Jobs after importing",
      t: 12 + holds.done - 0.1,
      actions: [],
      needs: [ids.northOfEmber, ids.ninthLamp, ids.harbourWeather],
      jobs: [ids.lowTide, ids.longOrbit, ids.glasswater],
      recent: [apogee, relay],
    },
    {
      name: "then hands off to Recent",
      t: 12 + holds.done + 0.05,
      actions: [],
      needs: [ids.northOfEmber, ids.ninthLamp, ids.harbourWeather],
      jobs: [ids.lowTide, ids.glasswater],
      recent: [ids.longOrbit, apogee, relay],
    },
    {
      name: "a new Request arrives first among Requests",
      t: 21,
      actions: [],
      needs: [ids.northOfEmber, ids.paperLanterns, ids.ninthLamp, ids.harbourWeather],
      jobs: [ids.lowTide, ids.glasswater],
      recent: [ids.longOrbit, apogee, relay],
    },
    {
      name: "the story's end",
      t: 96,
      actions: [],
      needs: [ids.northOfEmber, ids.paperLanterns, ids.ninthLamp, ids.harbourWeather],
      jobs: [],
      recent: [ids.saltAndSignal, ids.glasswater, ids.lowTide, ids.longOrbit, apogee, relay],
    },
    {
      name: "an approved Request stays in place while it starts",
      t: 5 + holds.approved - 0.1,
      actions: [approveHarbour],
      needs: [ids.northOfEmber, ids.ninthLamp, ids.harbourWeather],
      jobs: [ids.lowTide, ids.longOrbit, ids.glasswater],
      recent: [apogee, relay],
    },
    {
      name: "then joins Jobs at the top under the same key",
      t: 5 + holds.approved + 0.05,
      actions: [approveHarbour],
      needs: [ids.northOfEmber, ids.ninthLamp],
      jobs: [ids.harbourWeather, ids.lowTide, ids.longOrbit, ids.glasswater],
      recent: [apogee, relay],
    },
    {
      name: "Search again keeps the row in Needs you while it starts",
      t: 5 + holds.retried - 0.1,
      actions: [retryEmber],
      needs: [ids.northOfEmber, ids.ninthLamp, ids.harbourWeather],
      jobs: [ids.lowTide, ids.longOrbit, ids.glasswater],
      recent: [apogee, relay],
    },
    {
      name: "then moves it into Jobs by when it started",
      t: 5 + holds.retried + 0.05,
      actions: [retryEmber],
      needs: [ids.ninthLamp, ids.harbourWeather],
      jobs: [ids.lowTide, ids.northOfEmber, ids.longOrbit, ids.glasswater],
      recent: [apogee, relay],
    },
    {
      name: "a denied Request shows its reason, then leaves",
      t: 5 + holds.denied + 0.05,
      actions: [denyLamp],
      needs: [ids.northOfEmber, ids.harbourWeather],
      jobs: [ids.lowTide, ids.longOrbit, ids.glasswater],
      recent: [apogee, relay],
    },
  ];

  it.each(moments)("$name", ({ t, actions, needs, jobs, recent }) => {
    const home = homeView(worldAt(t, actions), actions);
    expect({ needs: keys(home.needs), jobs: keys(home.jobs), recent: keys(home.recent) }).toEqual({ needs, jobs, recent });
  });

  it("narrates each Request decision in place", () => {
    const state = (t: number, actions: readonly Action[], key: string) =>
      homeView(worldAt(t, actions), actions).needs.find((n) => n.view.key === key);
    const pending = state(4, [approveHarbour], ids.harbourWeather);
    const approved = state(5.5, [approveHarbour], ids.harbourWeather);
    const denied = state(5.5, [denyLamp], ids.ninthLamp);
    expect([pending, approved, denied].map((n) => (n?.kind === "request" ? n.view.state.kind : null))).toEqual(["pending", "approved", "denied"]);
    expect(approved?.kind === "request" && approved.view.state.kind === "approved" ? approved.view.state.journey.line : "").toMatch(/^Searching 4 Indexers/);
  });
});

describe("homeView invariants", () => {
  const logs: readonly (readonly Action[])[] = [[], [approveHarbour, retryEmber, denyLamp, { type: "approve", request: ids.paperLanterns, at: s(30) }]];
  const times = Array.from({ length: 401 }, (_, i) => i * 0.25);

  it.each(logs.map((l, i) => [i === 0 ? "the story alone" : "with decisions", l] as const))("%s: every Grab sits in exactly one tray", (_, actions) => {
    for (const t of times) {
      const world = worldAt(t, actions);
      const home = homeView(world, actions);
      const placed: (GrabId | null)[] = [...home.needs.map((n) => n.grab), ...home.jobs.map((j) => j.grab), ...home.recent.map((r) => r.grab)];
      const allKeys = [...keys(home.needs), ...keys(home.jobs), ...keys(home.recent)];
      expect(new Set(allKeys).size).toBe(allKeys.length);
      expect(placed.filter((g) => g !== null).sort()).toEqual(world.grabs.map((g) => g.id).sort());
      const failedAt = (id: GrabId): number => {
        const stage = world.grabs.find((g) => g.id === id)?.stage;
        return stage?.stage === "failed" ? stage.at : Infinity;
      };
      expect(home.jobs.filter((j) => t - failedAt(j.grab) >= holds.failed)).toEqual([]);
      expect(home.tint === null || !home.tint.failed).toBe(true);
    }
  });
});

describe("trackOf", () => {
  const at = (t: number, grab: GrabId) => {
    const g = worldAt(t, []).grabs.find((x) => x.id === grab);
    if (!g) throw new Error(`${grab} is missing at ${t}`);
    return trackOf(g).map((seg): SegmentStateProbe => (seg.waiting ? "waiting" : seg.state));
  };
  const cases: readonly [string, number, GrabId, SegmentStateProbe[]][] = [
    ["downloading, no Conversion", 0, ids.lowTide, ["done", "current", "ahead", "ahead", "skip", "ahead"]],
    ["converting", 0, ids.glasswater, ["done", "done", "done", "done", "current", "ahead"]],
    ["paused Conversion waits", 32, ids.glasswater, ["done", "done", "done", "done", "waiting", "ahead"]],
    ["failed at Import", 0, ids.northOfEmber, ["done", "done", "done", "failed", "skip", "ahead"]],
    ["waiting on a Transfer", 62, ids.saltAndSignal, ["done", "done", "waiting", "ahead", "skip", "ahead"]],
    ["imported", 20, ids.longOrbit, ["done", "done", "done", "done", "skip", "done"]],
  ];
  it.each(cases)("%s", (_, t, grab, expected) => expect(at(t, grab)).toEqual(expected));
});
