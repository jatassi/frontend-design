import { describe, expect, it } from "vitest";
import { planeCover } from "../stage/gl/renderer";
import { frameCentre, outgrown, paintSize } from "./paint";

const spans = Array.from({ length: 40 }, (_, i) => 0.4 + i * 0.1);

describe("frameCentre", () => {
  it.each(spans)("keeps the poster's focal point inside a %f-wide frame", (span) => {
    const c = frameCentre(span);
    expect(Math.abs(c)).toBeLessThan(span / 2);
    if (span <= 2 / 3) expect(Math.abs(c)).toBe(0);
  });
});

describe("paintSize", () => {
  it.each([
    [100, 150, 1, 100, 150],
    [100, 150, 2, 200, 300],
    [100, 150, 3, 200, 300],
    [100.4, 150.6, 1.5, 151, 226],
  ])("paints %f x %f at dpr %f as %i x %i", (w, h, dpr, pw, ph) => {
    expect(paintSize(w, h, dpr)).toEqual({ w: pw, h: ph });
  });

  it("repaints only past a tenth of growth or shrink", () => {
    const have = { w: 200, h: 300 };
    expect([outgrown(null, have), outgrown(have, { w: 215, h: 322 }), outgrown(have, { w: 230, h: 345 }), outgrown(have, { w: 170, h: 255 })]).toEqual([true, false, true, true]);
  });
});

describe("planeCover", () => {
  it("always samples inside the bitmap", () => {
    const misses: string[] = [];
    for (const w of [320, 390, 900, 1440, 2560])
      for (const h of [200, 400, 600, 900])
        for (const aspect of [0.6, 1, 16 / 9, 2])
          for (const anchored of [false, true]) {
            const [sx, sy, ox, oy] = planeCover(w, h, aspect, anchored);
            if (ox < 0 || oy < 0 || ox + sx > 1 + 1e-9 || oy + sy > 1 + 1e-9) misses.push(`${w}x${h} ${aspect} ${anchored}`);
          }
    expect(misses).toEqual([]);
  });
});
