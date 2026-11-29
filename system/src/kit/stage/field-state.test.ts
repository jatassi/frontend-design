import { describe, expect, it } from "vitest";
import { mulberry32, type Rng } from "../artwork/noise";
import { neutralPalette, type Palette } from "../palette/palette";
import { colourReaches } from "../variant";
import { artHeight, artWidth, mixAt, settled, startTransition, stateAt, targetState, type FieldState } from "./field-state";

function palette(rand: Rng): Palette {
  if (rand() < 0.15) return neutralPalette;
  const n = 1 + Math.floor(rand() * 4);
  const raw = Array.from({ length: n }, () => rand() + 0.05);
  const total = raw.reduce((a, b) => a + b, 0);
  const swatches = raw
    .map((w) => ({ color: { l: 0.2 + rand() * 0.7, c: rand() * 0.25, h: rand() * 360 }, weight: w / total, at: { x: rand(), y: rand() } }))
    .sort((a, b) => b.weight - a.weight);
  return { source: "neutral", key: swatches[0]?.color ?? neutralPalette.key, swatches, meanL: 0.5, colourless: false };
}

function state(rand: Rng): FieldState {
  const art = rand() < 0.3 ? null : new Float32Array(artWidth * artHeight * 4).map(() => rand());
  const colour = colourReaches[Math.floor(rand() * colourReaches.length)] ?? "ground";
  return targetState({ palette: palette(rand), art: art ? { lin: art, srgb: new Uint8ClampedArray(art.length) } : null, colour });
}

const near = (a: FieldState, b: FieldState): void => {
  expect(a.glows.map((g) => (g.k > 1e-6 ? [g.x, g.y, g.r, g.l, g.a, g.b, g.k] : [0]))).toEqual(
    b.glows.map((g) => (g.k > 1e-6 ? [g.x, g.y, g.r, g.l, g.a, g.b, g.k].map((v) => expect.closeTo(v, 6)) : [0])),
  );
  expect(a.chroma.dark).toBeCloseTo(b.chroma.dark, 6);
  const n = (a.art ?? b.art)?.length ?? 0;
  for (let i = 0; i < n; i += 97) expect(a.art?.[i] ?? 0).toBeCloseTo(b.art?.[i] ?? 0, 5);
};

describe("palette transitions", () => {
  it("pick up from the current mix when interrupted, with no jump", () => {
    const rand = mulberry32(3);
    for (let i = 0; i < 200; i++) {
      const t0 = 1000;
      const first = startTransition(state(rand), state(rand), t0, false);
      const at = t0 + rand() * 1100;
      const second = startTransition(stateAt(first, at), state(rand), at, false);
      near(stateAt(second, at), stateAt(first, at));
    }
  });

  it("land exactly on the target and stop", () => {
    const rand = mulberry32(5);
    for (let i = 0; i < 50; i++) {
      const to = state(rand);
      const tr = startTransition(state(rand), to, 0, rand() < 0.5);
      expect(mixAt(tr, tr.duration).done).toBe(true);
      const end = stateAt(tr, tr.duration);
      const lit = (f: FieldState): number[][] => f.glows.filter((g) => g.k > 0).map((g) => [g.x, g.y, g.k]).sort((p, q) => (p[0] ?? 0) - (q[0] ?? 0));
      expect(end.art).toBe(to.art);
      expect(lit(end)).toEqual(lit(to));
      expect(mixAt(settled(to, 0), 0).done).toBe(true);
    }
  });

  it("grow a glow that appears in place instead of sliding it in", () => {
    const rand = mulberry32(9);
    for (let i = 0; i < 100; i++) {
      const tr = startTransition(targetState({ palette: neutralPalette, art: null, colour: "spill" }), state(rand), 0, false);
      tr.to.glows.forEach((g, slot) => {
        const from = tr.from.glows[slot];
        if (from && from.k === 0 && g.k > 0) expect([from.x, from.y]).toEqual([g.x, g.y]);
      });
    }
  });

  it("take 1100ms, or a 300ms crossfade under reduced motion", () => {
    const rand = mulberry32(1);
    const a = state(rand);
    const b = state(rand);
    expect(startTransition(a, b, 0, false)).toMatchObject({ duration: 1100, glide: true });
    expect(startTransition(a, b, 0, true)).toMatchObject({ duration: 300, glide: false });
    expect(mixAt(startTransition(a, b, 0, true), 150).glows).toHaveLength(a.glows.length + b.glows.length);
  });

  it("leave the ground flat when colour reaches only light", () => {
    const rand = mulberry32(2);
    for (let i = 0; i < 20; i++) {
      const s = targetState({ palette: palette(rand), art: { lin: new Float32Array(4), srgb: new Uint8ClampedArray(4) }, colour: "light" });
      expect(s.art).toBeNull();
      expect(s.glows.every((g) => g.k === 0)).toBe(true);
    }
  });
});
