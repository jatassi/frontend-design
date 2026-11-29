import { describe, expect, it } from "vitest";
import { lchToSrgb } from "./oklab";
import type { Oklch, Palette } from "./palette";
import { samplePixels } from "./sample";

const W = 48;
const H = 27;

type Paint = (x: number, y: number) => Oklch;

function image(paint: Paint): Uint8ClampedArray {
  const px = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const [r, g, b] = lchToSrgb(paint(x, y));
      px.set([Math.round(r), Math.round(g), Math.round(b), 255], (y * W + x) * 4);
    }
  return px;
}

const hueGap = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);

const teal: Oklch = { l: 0.6, c: 0.11, h: 195 };
const amber: Oklch = { l: 0.6, c: 0.11, h: 75 };
const red: Oklch = { l: 0.58, c: 0.23, h: 28 };

function noisy(seed: number): Paint {
  let s = seed;
  const next = (): number => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => ({ l: 0.3 + next() * 0.5, c: next() * 0.2, h: next() * 360 });
}

interface Expect {
  colourless: boolean;
  swatches?: readonly { h: number; weight: number }[];
  keyChroma?: [number, number];
  meanL?: [number, number];
}

const cases: [string, Paint, Expect][] = [
  ["a solid hue is one swatch of that hue", () => teal, { colourless: false, swatches: [{ h: 195, weight: 1 }] }],
  [
    "a 3:1 split keeps both hues at their share",
    (x, y) => ((x + y * 3) % 4 === 0 ? amber : teal),
    { colourless: false, swatches: [{ h: 195, weight: 0.75 }, { h: 75, weight: 0.25 }] },
  ],
  [
    "a 3% fleck is dropped",
    (x, y) => (x % 6 === 0 && y % 6 === 0 ? amber : teal),
    { colourless: false, swatches: [{ h: 195, weight: 1 }] },
  ],
  ["a grey ramp is colourless", (x) => ({ l: 0.1 + (x / W) * 0.8, c: 0, h: 0 }), { colourless: true, meanL: [0.45, 0.55] }],
  ["near-white paper is colourless and bright", () => ({ l: 0.96, c: 0.012, h: 90 }), { colourless: true, meanL: [0.95, 0.97] }],
  [
    "a dark field with a saturated red lamp keys on the red",
    (x, y) => (Math.hypot(x - 24, y - 13) < 7 ? red : { l: 0.14, c: 0.01, h: 28 }),
    { colourless: false, swatches: [{ h: 28, weight: 1 }], keyChroma: [0.2, 0.26] },
  ],
];

function check(p: Palette, e: Expect): void {
  expect(p.colourless).toBe(e.colourless);
  if (e.meanL) {
    expect(p.meanL).toBeGreaterThanOrEqual(e.meanL[0]);
    expect(p.meanL).toBeLessThanOrEqual(e.meanL[1]);
  }
  if (e.colourless) {
    expect(p.key.c).toBe(0);
    expect(p.swatches).toHaveLength(1);
    return;
  }
  expect(p.swatches.reduce((s, w) => s + w.weight, 0)).toBeCloseTo(1, 6);
  expect(p.key).toEqual(p.swatches[0]!.color);
  if (e.swatches) {
    expect(p.swatches.map((s) => Math.round(s.color.h))).toHaveLength(e.swatches.length);
    e.swatches.forEach((want, i) => {
      const got = p.swatches[i]!;
      expect(hueGap(got.color.h, want.h)).toBeLessThan(3);
      expect(Math.abs(got.weight - want.weight)).toBeLessThan(0.04);
    });
  }
  if (e.keyChroma) {
    expect(p.key.c).toBeGreaterThanOrEqual(e.keyChroma[0]);
    expect(p.key.c).toBeLessThanOrEqual(e.keyChroma[1]);
  }
}

describe("samplePixels", () => {
  it.each(cases)("%s", (_, paint, want) => check(samplePixels(image(paint), W, H), want));

  it("returns the same palette for the same pixels", () => {
    const px = image(noisy(7));
    const first = samplePixels(px, W, H);
    expect(first.swatches.length).toBeGreaterThan(1);
    expect(samplePixels(px.slice(), W, H)).toEqual(first);
  });

  it("keeps swatch weights sorted and above the drop line", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const p = samplePixels(image(noisy(seed)), W, H);
      const weights = p.swatches.map((s) => s.weight);
      expect([...weights].sort((a, b) => b - a)).toEqual(weights);
      expect(Math.min(...weights)).toBeGreaterThanOrEqual(0.06);
    }
  });
});
