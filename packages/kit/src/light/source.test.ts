import { describe, expect, it } from "vitest";
import { begin, perimeter, release, resume, rimPoint, sample, timing, type Box, type Emitter, type Run, type Shape } from "./source";

interface Host {
  name: string;
  box: Box;
  radius: number;
  scale: number;
}

const card: Host = { name: "pairing card", box: { left: 1048, top: 152, width: 340, height: 236 }, radius: 14, scale: 1 };
const hosts: readonly Host[] = [
  card,
  { name: "search sheet", box: { left: 872, top: 8, width: 560, height: 884 }, radius: 12, scale: 1 },
  { name: "phone card", box: { left: 16, top: 120, width: 358, height: 300 }, radius: 14, scale: 0.72 },
  { name: "compact card", box: { left: 0, top: 0, width: 220, height: 120 }, radius: 10, scale: 1 },
];

const shape = (h: Host): Shape => ({ host: h.box, radius: h.radius, scale: h.scale, follow: null });

function onRim(b: Box, r: number, x: number, y: number): number {
  const cx = b.left + b.width / 2;
  const cy = b.top + b.height / 2;
  const qx = Math.abs(x - cx) - b.width / 2 + r;
  const qy = Math.abs(y - cy) - b.height / 2 + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function rimBrightness(run: Run, p: Shape, t: number, n = 400): number[] {
  const s = sample(run, p, t);
  if (!s) return Array.from({ length: n }, () => 0);
  return Array.from({ length: n }, (_, k) => {
    const q = rimPoint(p.host, p.radius, k / n);
    return s.frame.emitters.reduce((sum, e) => sum + e.i * Math.exp(-((q.x - e.x) ** 2 + (q.y - e.y) ** 2) / (e.r * e.r)), 0);
  });
}

describe("rim geometry", () => {
  it.each(hosts)("every rim point of the $name lies on its rounded rectangle", (h) => {
    for (let k = 0; k < 97; k++) {
      const q = rimPoint(h.box, h.radius, k / 97);
      expect(Math.abs(onRim(h.box, Math.min(h.radius, h.box.height / 2), q.x, q.y))).toBeLessThan(0.01);
    }
  });

  it.each(hosts)("rim points of the $name are evenly spaced along its perimeter", (h) => {
    const n = 200;
    const step = perimeter(h.box, h.radius) / n;
    for (let k = 0; k < n; k++) {
      const a = rimPoint(h.box, h.radius, k / n);
      const b = rimPoint(h.box, h.radius, (k + 1) / n);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThanOrEqual(step + 0.01);
    }
  });
});

describe("precious", () => {
  it.each(hosts)("never lights more than half the $name's rim at once", (h) => {
    const run = begin("precious", 0, false);
    const frames = Array.from({ length: 66 }, (_, k) => rimBrightness(run, shape(h), k * 0.04));
    const peak = Math.max(...frames.flat());
    for (const b of frames) expect(b.filter((v) => v > peak * 0.5).length / b.length).toBeLessThanOrEqual(0.5);
  });

  it.each([false, true])("plays once and ends (reduced motion %s)", (reduced) => {
    const p = shape(card);
    const run = begin("precious", 0, reduced);
    expect(sample(run, p, 0.5)).not.toBeNull();
    expect(sample(run, p, 3)).toBeNull();
  });

  it("sends a wavefront outwards after the sweep", () => {
    const p = shape(card);
    const run = begin("precious", 0, false);
    const at = (t: number): number => sample(run, p, t)?.frame.wave?.at ?? -1;
    expect(at(timing.sweep - 0.1)).toBe(-1);
    expect(at(timing.sweep + 0.4)).toBeGreaterThan(at(timing.sweep + 0.2));
  });

  it("fades out faster than it plays when its host stops being precious", () => {
    const p = shape(card);
    const cut = release(begin("precious", 0, false), 0.5);
    expect(sample(cut, p, 0.5 + timing.cut + 0.01)).toBeNull();
  });
});

describe("alive", () => {
  const p = shape(card);
  const total = (run: Run, t: number): number => sample(run, p, t)?.frame.emitters.reduce((s, e) => s + e.i, 0) ?? 0;

  it.each([
    { name: "fades in", run: begin("alive", 0, false), check: (r: Run) => total(r, 0.1) < total(r, timing.aliveIn) },
    { name: "keeps going while active", run: begin("alive", 0, false), check: (r: Run) => sample(r, p, 600) !== null },
    { name: "ends after it is released", run: release(begin("alive", 0, false), 2), check: (r: Run) => sample(r, p, 2 + timing.aliveOut + 0.01) === null },
    { name: "reverses faster than it plays", run: release(begin("alive", 0, false), 2), check: () => timing.aliveOut < timing.aliveIn },
  ])("$name", ({ run, check }) => {
    expect(check(run)).toBe(true);
  });

  it("picks up from its current level when it resumes mid-fade", () => {
    const off = release(begin("alive", 0, false), 2);
    const before = total(off, 2.15);
    const on = off.kind === "alive" ? resume(off, 2.15) : off;
    expect(Math.abs(total(on, 2.15) - before)).toBeLessThan(1e-9);
  });

  const sheet: Box = { left: 0, top: 120, width: 390, height: 724 };
  it.each([
    { edge: "side", top: false, on: (e: Emitter) => e.x === sheet.left },
    { edge: "top", top: true, on: (e: Emitter) => e.y === sheet.top },
  ])("rides the host's $edge edge while it follows a row", ({ top, on }) => {
    for (const reduced of [false, true]) {
      const follow = { y: 500, top, row: null, landed: 9 };
      const lead = sample(begin("alive", 0, reduced), { host: sheet, radius: 14, scale: 0.72, follow }, 2)?.frame.emitters[0];
      expect(lead && on(lead)).toBe(true);
    }
  });

  it("holds a still frame under reduced motion once it has faded in", () => {
    const run = begin("alive", 0, true);
    const a = sample(run, p, 1);
    const b = sample(run, p, 9);
    expect(a?.still).toBe(Infinity);
    expect(b?.frame).toEqual(a?.frame);
  });
});
