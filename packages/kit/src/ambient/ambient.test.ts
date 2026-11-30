import { describe, expect, it } from "vitest";
import { artworkId, type ArtworkId } from "../artwork/types";
import { neutralPalette, type Palette } from "../palette/palette";
import { createAmbient, type AmbientSource } from "./ambient";

const A = artworkId("a");
const B = artworkId("b");
const slow = new Set<ArtworkId>([artworkId("slow")]);
const S = artworkId("slow");

const paletteOf = (id: ArtworkId): Palette => ({ ...neutralPalette, source: id, colourless: false });
const art = (id: ArtworkId, failed?: boolean): AmbientSource => ({ kind: "artwork", id, failed });

type Op =
  | { claim: number; rank: number; source: AmbientSource }
  | { release: number; delay: number }
  | { advance: number }
  | { arrive: ArtworkId };

function run(ops: readonly Op[]): Promise<string[]> {
  let clock = 0;
  const timers: { at: number; fn: () => void; live: boolean }[] = [];
  const pending = new Map<ArtworkId, () => void>();
  const shown: string[] = [];
  const store = createAmbient({
    resolve: (id) => (slow.has(id) ? new Promise<Palette>((ok) => pending.set(id, () => ok(paletteOf(id)))) : paletteOf(id)),
    apply: (scene) => shown.push(scene.backdrop ?? "neutral"),
    later(fn, ms) {
      const t = { at: clock + ms, fn, live: true };
      timers.push(t);
      return () => {
        t.live = false;
      };
    },
  });
  return ops.reduce(async (prev, op) => {
    await prev;
    if ("claim" in op) store.claim(op.claim, op.rank, op.source);
    else if ("release" in op) store.release(op.release, op.delay);
    else if ("arrive" in op) {
      pending.get(op.arrive)?.();
      await Promise.resolve();
    } else {
      clock += op.advance;
      for (const t of timers.filter((t) => t.live && t.at <= clock)) {
        t.live = false;
        t.fn();
      }
    }
  }, Promise.resolve()).then(() => shown);
}

const rows: readonly { rule: string; ops: readonly Op[]; shown: readonly string[] }[] = [
  {
    rule: "the deepest caller wins, a shallower one mounted later does not",
    ops: [{ claim: 1, rank: 1, source: art(A) }, { claim: 2, rank: 2, source: art(B) }, { claim: 3, rank: 0, source: { kind: "neutral" } }],
    shown: ["a", "b"],
  },
  {
    rule: "release waits for returnDelay, then falls back to the next caller",
    ops: [{ claim: 1, rank: 1, source: art(A) }, { claim: 2, rank: 2, source: art(B) }, { release: 2, delay: 450 }, { advance: 449 }, { advance: 1 }],
    shown: ["a", "b", "a"],
  },
  {
    rule: "a remount inside the delay cancels the release",
    ops: [{ claim: 1, rank: 1, source: art(A) }, { release: 1, delay: 0 }, { claim: 1, rank: 1, source: art(A) }, { advance: 10 }],
    shown: ["a"],
  },
  {
    rule: "releasing the last caller returns the room to neutral",
    ops: [{ claim: 1, rank: 1, source: art(A) }, { release: 1, delay: 0 }, { advance: 0 }],
    shown: ["a", "neutral"],
  },
  {
    rule: "a failed Work is never a source, even when it is deepest",
    ops: [{ claim: 1, rank: 1, source: art(A) }, { claim: 2, rank: 2, source: art(B, true) }, { claim: 2, rank: 2, source: art(B) }],
    shown: ["a", "neutral", "b"],
  },
  {
    rule: "a palette that arrives after its source was superseded is dropped",
    ops: [{ claim: 1, rank: 1, source: art(S) }, { claim: 2, rank: 2, source: art(B) }, { arrive: S }],
    shown: ["b"],
  },
  {
    rule: "a palette that arrives while still wanted is shown",
    ops: [{ claim: 1, rank: 1, source: art(S) }, { arrive: S }],
    shown: ["slow"],
  },
  {
    rule: "a deeper caller with the same artwork changes nothing",
    ops: [{ claim: 1, rank: 1, source: art(A) }, { claim: 2, rank: 2, source: art(A) }, { release: 2, delay: 0 }, { advance: 0 }],
    shown: ["a"],
  },
];

describe("ambient store", () => {
  it.each(rows)("$rule", async ({ ops, shown }) => {
    expect(await run(ops)).toEqual(shown);
  });
});
