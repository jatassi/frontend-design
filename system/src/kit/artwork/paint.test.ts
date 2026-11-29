import { describe, expect, it } from "vitest";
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
