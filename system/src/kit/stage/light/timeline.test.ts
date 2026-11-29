import { describe, expect, it } from "vitest";
import type { LightKind } from "../../variant";
import { begin, sample, timing, toggle, type Sample } from "./timeline";

interface Row {
  rule: string;
  kind: LightKind;
  reduced?: boolean;
  offAt?: number;
  at: number;
  expect: "done" | Partial<Sample>;
}

const rows: readonly Row[] = [
  { rule: "precious plays once and leaves", kind: "precious", at: timing.precious, expect: "done" },
  { rule: "precious is still lit just before it leaves", kind: "precious", at: timing.precious - 20, expect: { level: 1 } },
  { rule: "precious breathes in before the arc launches", kind: "precious", at: timing.breathe, expect: { arc: 0, rim: 0.3 } },
  { rule: "cancelling precious reverses at 0.6x of the time played", kind: "precious", offAt: 1000, at: 1000 + 1000 * timing.reverse, expect: "done" },
  { rule: "a cancelled precious is still reversing before then", kind: "precious", offAt: 1000, at: 1000 + 1000 * timing.reverse - 20, expect: { level: 1 } },
  { rule: "reduced precious is a static rim, no arc or wash", kind: "precious", reduced: true, at: 500, expect: { level: 1, arc: 0, wash: 0 } },
  { rule: "reduced precious fades in and out within 1.1s", kind: "precious", reduced: true, at: 1100, expect: "done" },
  { rule: "alive fades in over 600ms", kind: "alive", at: timing.aliveIn, expect: { level: 1 } },
  { rule: "alive lasts as long as its state", kind: "alive", at: 60_000, expect: { level: 1, still: false } },
  { rule: "alive fades out in 300ms when the result arrives", kind: "alive", offAt: 2000, at: 2000 + timing.aliveOut, expect: "done" },
  { rule: "reduced alive is a static rim", kind: "alive", reduced: true, at: 5000, expect: { level: 1, breathe: 0, drift: 0, still: true } },
  { rule: "the beam draws to its end", kind: "dangerous", at: timing.draw, expect: { extent: 1, level: 1 } },
  { rule: "the beam persists until fixed", kind: "dangerous", at: 600_000, expect: { extent: 1 } },
  { rule: "the beam's pulse runs on a 2.4s period", kind: "dangerous", at: timing.pulse * 3 + timing.pulse / 4, expect: { pulse: 0.25 } },
  { rule: "fixing retracts the beam faster than it drew", kind: "dangerous", offAt: 5000, at: 5000 + timing.draw * timing.reverse, expect: "done" },
  { rule: "the retracting beam is still drawn halfway through", kind: "dangerous", offAt: 5000, at: 5000 + timing.draw * timing.reverse * 0.5, expect: { level: 1 } },
  { rule: "the reduced beam is static", kind: "dangerous", reduced: true, at: 5000, expect: { extent: 1, pulse: -1, still: true } },
];

describe("light timeline", () => {
  it.each(rows)("$rule", ({ kind, reduced = false, offAt, at, expect: want }) => {
    let run = begin(kind, 0, reduced);
    if (offAt !== undefined) run = toggle(run, false, offAt);
    const got = sample(run, at);
    if (want === "done") return expect(got).toBeNull();
    expect(got).not.toBeNull();
    for (const [k, v] of Object.entries(want)) expect(got?.[k as keyof Sample]).toBeCloseTo(Number(v), 3);
  });
});
