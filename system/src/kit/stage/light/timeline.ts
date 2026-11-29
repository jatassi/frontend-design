import type { LightKind } from "../../variant";

export type Curve = (x: number) => number;

export function bezier(x1: number, y1: number, x2: number, y2: number): Curve {
  const ax = 3 * x1 - 3 * x2 + 1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = ((ax * t + bx) * t + cx) * t - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(err) < 1e-6 || d === 0) break;
      t = Math.min(1, Math.max(0, t - err / d));
    }
    return ((ay * t + by) * t + cy) * t;
  };
}

export const curves = {
  ease: bezier(0.25, 0.1, 0.25, 1),
  out: bezier(0.23, 1, 0.32, 1),
  sweep: bezier(0.4, 0, 0.2, 1),
  wash: bezier(0.22, 1, 0.36, 1),
} as const;

export const timing = {
  breathe: 180,
  arc: 1400,
  wash: 1500,
  precious: 180 + 1500,
  reverse: 0.6,
  aliveIn: 600,
  aliveOut: 300,
  aliveBreath: 2600,
  drift: 7000,
  draw: 700,
  pulse: 2400,
  reduced: 300,
  reducedHold: 500,
} as const;

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export interface Ramp {
  from: number;
  to: number;
  at: number;
  ms: number;
  curve: keyof typeof curves;
}

const rampAt = (r: Ramp, t: number): number =>
  r.ms <= 0 ? r.to : r.from + (r.to - r.from) * curves[r.curve](clamp01((t - r.at) / r.ms));
const rampDone = (r: Ramp, t: number): boolean => r.ms <= 0 || t >= r.at + r.ms;

function retarget(r: Ramp, to: number, t: number, ms: number, curve: Ramp["curve"]): Ramp {
  const from = rampAt(r, t);
  return { from, to, at: t, ms: ms * Math.abs(to - from), curve };
}

export type Run =
  | { kind: "precious"; reduced: boolean; at: number; back: { at: number; from: number } | null }
  | { kind: "alive"; reduced: boolean; on: boolean; level: Ramp }
  | { kind: "dangerous"; reduced: boolean; on: boolean; level: Ramp; extent: Ramp };

export interface Sample {
  level: number;
  rim: number;
  arc: number;
  head: number;
  wash: number;
  washAt: number;
  breathe: number;
  drift: number;
  extent: number;
  pulse: number;
  still: boolean;
}

const quiet: Sample = { level: 0, rim: 0, arc: 0, head: 0, wash: 0, washAt: 0, breathe: 0, drift: 0, extent: 1, pulse: -1, still: false };
const zero: Ramp = { from: 0, to: 0, at: 0, ms: 0, curve: "ease" };

export function begin(kind: LightKind, t: number, reduced: boolean): Run {
  if (kind === "precious") return { kind, reduced, at: t, back: null };
  if (kind === "alive") return { kind, reduced, on: true, level: retarget(zero, 1, t, reduced ? timing.reduced : timing.aliveIn, "ease") };
  return {
    kind,
    reduced,
    on: true,
    level: retarget(zero, 1, t, reduced ? timing.reduced : 160, "ease"),
    extent: reduced ? { ...zero, to: 1 } : retarget(zero, 1, t, timing.draw, "out"),
  };
}

const position = (run: Extract<Run, { kind: "precious" }>, t: number): number =>
  run.back ? run.back.from - (t - run.back.at) / timing.reverse : t - run.at;

const preciousEnd = (reduced: boolean): number => (reduced ? timing.reduced * 2 + timing.reducedHold : timing.precious);

export function toggle(run: Run, on: boolean, t: number): Run {
  if (run.kind === "precious") {
    if (on) return begin("precious", t, run.reduced);
    if (run.back) return run;
    return { ...run, back: { at: t, from: Math.min(position(run, t), preciousEnd(run.reduced)) } };
  }
  if (run.on === on) return run;
  if (run.kind === "alive") {
    const ms = on ? (run.reduced ? timing.reduced : timing.aliveIn) : (run.reduced ? timing.reduced * timing.reverse : timing.aliveOut);
    return { ...run, on, level: retarget(run.level, on ? 1 : 0, t, ms, "ease") };
  }
  if (run.reduced) return { ...run, on, level: retarget(run.level, on ? 1 : 0, t, on ? timing.reduced : timing.reduced * timing.reverse, "ease") };
  return {
    ...run,
    on,
    level: on ? retarget(run.level, 1, t, 160, "ease") : run.level,
    extent: retarget(run.extent, on ? 1 : 0, t, on ? timing.draw : timing.draw * timing.reverse, on ? "out" : "sweep"),
  };
}

function precious(run: Extract<Run, { kind: "precious" }>, t: number): Sample | null {
  const u = position(run, t);
  const end = preciousEnd(run.reduced);
  if (u >= end || (run.back && u <= 0)) return null;
  if (run.reduced) {
    const r = timing.reduced;
    const level = u < r ? curves.ease(u / r) : u < r + timing.reducedHold ? 1 : 1 - curves.ease((u - r - timing.reducedHold) / r);
    return { ...quiet, level, rim: 0.8 };
  }
  const gather = curves.ease(clamp01(u / timing.breathe));
  const a = clamp01((u - timing.breathe) / timing.arc);
  const w = clamp01((u - timing.breathe) / timing.wash);
  return {
    ...quiet,
    level: 1,
    rim: 0.3 * gather * (1 - smooth(timing.breathe + timing.arc * 0.55, end, u)),
    arc: smooth(0, 0.15, a) * (1 - smooth(0.72, 1, a)),
    head: curves.sweep(a),
    wash: smooth(0, 0.2, w) * (1 - smooth(0.62, 1, w)),
    washAt: curves.wash(w),
  };
}

export function sample(run: Run, t: number): Sample | null {
  if (run.kind === "precious") return precious(run, t);
  const level = rampAt(run.level, t);
  if (run.kind === "alive") {
    const settled = rampDone(run.level, t);
    if (!run.on && settled) return null;
    return {
      ...quiet,
      level,
      rim: 1,
      breathe: run.reduced ? 0 : 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / timing.aliveBreath),
      drift: run.reduced ? 0 : t / timing.drift,
      still: run.reduced && run.on && settled,
    };
  }
  const extent = rampAt(run.extent, t);
  const settled = rampDone(run.level, t) && rampDone(run.extent, t);
  if (!run.on && settled) return null;
  return {
    ...quiet,
    level: run.reduced ? level : level * smooth(0, 0.04, extent),
    rim: 1,
    extent,
    pulse: run.reduced ? -1 : (t / timing.pulse) % 1,
    still: run.reduced && run.on && settled,
  };
}
