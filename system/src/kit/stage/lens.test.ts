import { describe, expect, it } from "vitest";
import { lensMap } from "./lens";

const at = (m: ReturnType<typeof lensMap>, x: number, y: number): [number, number] => {
  const i = (y * m.width + x) * 4;
  return [m.rgba[i] ?? 0, m.rgba[i + 1] ?? 0];
};

describe("lensMap", () => {
  const m = lensMap(120, 48, 24, 12, 7);

  it.each([
    ["the flat middle", 60, 24],
    ["just inside the bezel", 60, 13],
  ])("leaves %s unmoved", (_name, x, y) => {
    const [r, g] = at(m, x, y);
    expect(Math.abs(r - 128)).toBeLessThanOrEqual(1);
    expect(Math.abs(g - 128)).toBeLessThanOrEqual(1);
  });

  it.each([
    ["top edge pulls down", 60, 0, [0, 1]],
    ["bottom edge pulls up", 60, 47, [0, -1]],
    ["left edge pulls right", 2, 24, [1, 0]],
    ["right edge pulls left", 117, 24, [-1, 0]],
  ] as const)("%s, toward the middle", (_name, x, y, dir) => {
    const [r, g] = at(m, x, y);
    expect(Math.sign(Math.round((r - 128) / 8)) || 0).toBe(dir[0]);
    expect(Math.sign(Math.round((g - 128) / 8)) || 0).toBe(dir[1]);
  });

  it("never asks for more than the filter scale can encode", () => {
    expect([...m.rgba].every((v) => v >= 0 && v <= 255)).toBe(true);
    expect(m.scale).toBeGreaterThan(7 * 2);
  });
});
