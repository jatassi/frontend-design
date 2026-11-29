import type { LightKind } from "../look";

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Emitter {
  x: number;
  y: number;
  i: number;
  r: number;
  reach: number;
}

export interface Wave {
  x: number;
  y: number;
  at: number;
  width: number;
  i: number;
}

export interface Frame {
  emitters: Emitter[];
  wave: Wave | null;
}

export interface Follow {
  y: number;
  top: boolean;
  row: { x: number; y: number } | null;
  landed: number;
}

export interface Shape {
  host: Box;
  radius: number;
  scale: number;
  follow: Follow | null;
}

interface Ramp {
  from: number;
  to: number;
  at: number;
  dur: number;
}

export type Run =
  | { kind: "alive"; reduced: boolean; start: number; level: Ramp }
  | { kind: "precious"; reduced: boolean; start: number; cut: Ramp | null };

export interface Sample {
  frame: Frame;
  still: number;
}

export const timing = {
  aliveIn: 0.6,
  aliveOut: 0.35,
  sweep: 1.1,
  precious: 2.6,
  cut: 0.3,
  reduced: 0.3,
  reducedOut: 0.2,
  reducedHold: 1.6,
  glide: 0.5,
} as const;

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOut = (u: number): number => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
export const easeOut = (u: number): number => 1 - (1 - clamp01(u)) ** 3;

const rampAt = (r: Ramp, t: number): number => (r.dur <= 0 ? r.to : r.from + (r.to - r.from) * smooth(0, 1, (t - r.at) / r.dur));
const rampDone = (r: Ramp, t: number): boolean => r.dur <= 0 || t >= r.at + r.dur;
const retarget = (r: Ramp, to: number, t: number, full: number): Ramp => {
  const from = rampAt(r, t);
  return { from, to, at: t, dur: full * Math.abs(to - from) };
};

export function begin(kind: LightKind, t: number, reduced: boolean): Run {
  if (kind === "precious") return { kind, reduced, start: t, cut: null };
  return { kind, reduced, start: t, level: { from: 0, to: 1, at: t, dur: reduced ? timing.reduced : timing.aliveIn } };
}

export function release(run: Run, t: number): Run {
  if (run.kind === "precious") return run.cut ? run : { ...run, cut: { from: 1, to: 0, at: t, dur: run.reduced ? timing.reducedOut : timing.cut } };
  if (run.level.to === 0) return run;
  return { ...run, level: retarget(run.level, 0, t, run.reduced ? timing.reducedOut : timing.aliveOut) };
}

export function resume(run: Extract<Run, { kind: "alive" }>, t: number): Run {
  if (run.level.to === 1) return run;
  return { ...run, level: retarget(run.level, 1, t, run.reduced ? timing.reduced : timing.aliveIn) };
}

export const lit = (run: Run): boolean => (run.kind === "alive" ? run.level.to === 1 : run.cut === null);

export function perimeter(b: Box, radius: number): number {
  const r = Math.min(radius, b.width / 2, b.height / 2);
  return 2 * (b.width - 2 * r) + 2 * (b.height - 2 * r) + 2 * Math.PI * r;
}

export function rimPoint(b: Box, radius: number, s: number): { x: number; y: number } {
  const r = Math.min(radius, b.width / 2, b.height / 2);
  const right = b.left + b.width;
  const bottom = b.top + b.height;
  const sw = b.width - 2 * r;
  const sh = b.height - 2 * r;
  const arc = (Math.PI * r) / 2;
  let d = (((s % 1) + 1) % 1) * (2 * sw + 2 * sh + 4 * arc);
  const corner = (cx: number, cy: number, a0: number): { x: number; y: number } => {
    const a = a0 + (r > 0 ? d / r : 0);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  if (d < sw) return { x: b.left + r + d, y: b.top };
  d -= sw;
  if (d < arc) return corner(right - r, b.top + r, -Math.PI / 2);
  d -= arc;
  if (d < sh) return { x: right, y: b.top + r + d };
  d -= sh;
  if (d < arc) return corner(right - r, bottom - r, 0);
  d -= arc;
  if (d < sw) return { x: right - r - d, y: bottom };
  d -= sw;
  if (d < arc) return corner(b.left + r, bottom - r, Math.PI / 2);
  d -= arc;
  if (d < sh) return { x: b.left, y: bottom - r - d };
  d -= sh;
  return corner(b.left + r, b.top + r, Math.PI);
}

function topRight(b: Box, radius: number): number {
  const r = Math.min(radius, b.width / 2, b.height / 2);
  return (b.width - 2 * r + (Math.PI * r) / 4) / perimeter(b, radius);
}

function edgeAt(host: Box, radius: number, f: Follow, y: number): { x: number; y: number } {
  if (!f.top) return { x: host.left, y };
  const k = Math.min(1, Math.max(0, (y - host.top) / host.height));
  return { x: host.left + radius + (host.width - 2 * radius) * k, y: host.top };
}

function alive(p: Shape, u: number, level: number, reduced: boolean): Emitter[] {
  const { host, radius, scale } = p;
  const at = (s: number, i: number, r: number, reach: number): Emitter => ({ ...rimPoint(host, radius, s), i: i * level, r: r * scale, reach: reach * scale });
  if (reduced) {
    const lead = p.follow ? [{ ...edgeAt(host, radius, p.follow, p.follow.y), i: 0.55 * level, r: 80 * scale, reach: 170 * scale }] : [at(0.05, 0.5, 90, 170)];
    return [...lead, at(0.13, 0.32, 70, 150), at(0.6, 0.26, 120, 170)];
  }
  const L = perimeter(host, radius) / scale;
  const breath = 0.84 + 0.16 * (0.6 * Math.sin(1.05 * u) + 0.4 * Math.sin(1.71 * u + 1));
  if (p.follow) {
    const f = p.follow;
    const trail = Math.min(host.top + host.height - radius, Math.max(host.top + radius, f.y - (60 + 30 * Math.sin(0.7 * u)) * scale));
    const out: Emitter[] = [
      { ...edgeAt(host, radius, f, f.y), i: 0.62 * breath * level, r: 70 * scale, reach: 170 * scale },
      { ...edgeAt(host, radius, f, trail), i: 0.22 * breath * level, r: 90 * scale, reach: 150 * scale },
    ];
    if (f.row) {
      const flash = 0.8 * Math.exp(-f.landed / 0.4) * (1 - Math.exp(-f.landed / 0.05));
      if (flash > 0.01) out.push({ x: f.row.x, y: f.row.y, i: flash * level, r: 40 * scale, reach: 120 * scale });
    }
    return out;
  }
  const walk = (16 * u) / L;
  return [
    at(0.04 + walk + (60 * Math.sin(0.41 * u)) / L, breath * (0.44 + 0.1 * Math.sin(1.27 * u + 2 * Math.sin(0.31 * u))), 70, 180),
    at(0.47 + walk + (50 * Math.sin(0.29 * u + 1.1)) / L, breath * (0.36 + 0.12 * Math.sin(0.93 * u + 0.4)), 80, 180),
    at(0.74 + walk + (40 * Math.sin(0.23 * u + 2.3)) / L, breath * 0.2, 140, 200),
  ];
}

function precious(p: Shape, u: number, gain: number, reduced: boolean): Frame {
  const { host, radius, scale } = p;
  const s0 = topRight(host, radius);
  const meet = s0 + 0.5;
  const at = (s: number, i: number, r: number, reach: number): Emitter => ({ ...rimPoint(host, radius, s), i: i * gain, r: r * scale, reach: reach * scale });
  if (reduced) {
    return {
      emitters: [at(meet - 0.045, 0.34, 80, 170), at(meet, 0.55, 90, 170), at(meet + 0.03, 0.3, 70, 160)],
      wave: { ...rimPoint(host, radius, meet), at: 90 * scale, width: 150 * scale, i: 0.42 * gain },
    };
  }
  const emitters: Emitter[] = [];
  const env = smooth(0, 0.12, u) * (1 - smooth(timing.sweep - 0.15, timing.sweep + 0.25, u));
  for (let k = 0; k < 7; k++) {
    const tk = u - k * 0.024;
    if (tk < 0) break;
    const head = 0.5 * easeInOut(clamp01(tk / timing.sweep));
    const fall = (1 - k / 7) ** 1.6;
    if (env * fall < 0.004) continue;
    emitters.push(at(s0 + head, 1.1 * env * fall, 34 + 6 * k, 160));
    if (k < 3) emitters.push(at(s0 - head, 0.3 * env * fall, 30 + 5 * k, 140));
  }
  const tf = u - timing.sweep;
  let wave: Wave | null = null;
  if (tf > 0) {
    const flash = (1 - Math.exp(-tf / 0.06)) * Math.exp(-tf / 0.42);
    emitters.push(at(meet, 0.95 * flash, 64, 170));
    emitters.push(at(meet + 0.035, 0.35 * flash, 80, 150));
    emitters.push(at(meet - 0.035, 0.35 * flash, 80, 150));
    wave = { ...rimPoint(host, radius, meet), at: tf * 520 * scale, width: 120 * scale, i: 1.05 * gain * Math.exp(-tf * 1.2) * smooth(0, 0.08, tf) };
  }
  return { emitters, wave };
}

const reducedEnd = timing.reduced + timing.reducedHold + timing.reducedOut;

function preciousGain(run: Extract<Run, { kind: "precious" }>, u: number, t: number): number {
  const cut = run.cut ? rampAt(run.cut, t) : 1;
  if (!run.reduced) return cut * (1 - smooth(timing.precious - 0.35, timing.precious, u));
  const fade = smooth(0, timing.reduced, u) * (1 - smooth(timing.reduced + timing.reducedHold, reducedEnd, u));
  return fade * cut;
}

export function sample(run: Run, p: Shape, t: number): Sample | null {
  const u = t - run.start;
  if (run.kind === "alive") {
    if (run.level.to === 0 && rampDone(run.level, t)) return null;
    const level = rampAt(run.level, t);
    const settled = rampDone(run.level, t);
    return { frame: { emitters: alive(p, u, level, run.reduced), wave: null }, still: run.reduced && settled ? Infinity : 0 };
  }
  const end = run.reduced ? reducedEnd : timing.precious;
  if (u >= end || (run.cut && rampDone(run.cut, t))) return null;
  const gain = preciousGain(run, u, t);
  const holding = run.reduced && !run.cut && u >= timing.reduced && u < timing.reduced + timing.reducedHold;
  return { frame: precious(p, u, gain, run.reduced), still: holding ? timing.reduced + timing.reducedHold - u : 0 };
}
