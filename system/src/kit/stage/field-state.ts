import { lchToLab } from "../palette/oklab";
import type { Palette } from "../palette/palette";
import { fieldSpec, type ColourReach, type Theme } from "../variant";

export const artWidth = 64;
export const artHeight = 36;

export interface Art {
  readonly lin: Float32Array;
  readonly srgb: Uint8ClampedArray;
}

export interface Glow {
  x: number;
  y: number;
  r: number;
  l: number;
  a: number;
  b: number;
  k: number;
}

export interface FieldState {
  art: Float32Array | null;
  glows: readonly Glow[];
  chroma: { dark: number; light: number };
  gain: number;
}

export interface FieldInputs {
  palette: Palette;
  art: Art | null;
  colour: ColourReach;
}

export interface Transition {
  from: FieldState;
  to: FieldState;
  t0: number;
  duration: number;
  glide: boolean;
}

export interface FieldMix {
  artA: Float32Array | null;
  artB: Float32Array | null;
  mix: number;
  glows: readonly Glow[];
  chroma: { dark: number; light: number };
  gain: number;
  done: boolean;
}

export const artAspect = artWidth / artHeight;

export function cover(viewW: number, viewH: number, aspect: number): [number, number, number, number] {
  const view = viewW / viewH;
  if (view > aspect) {
    const sy = aspect / view;
    return [1, sy, 0, (1 - sy) / 2];
  }
  const sx = view / aspect;
  return [sx, 1, (1 - sx) / 2, 0];
}

export const fieldGains: Readonly<Record<Theme, { art: number; glow: number }>> = {
  dark: { art: 0.075, glow: 0.05 },
  light: { art: 0.15, glow: 0.06 },
};

export const stain = { soft: 0.06, hue: 0.55, dim: 0.06 } as const;

export const glowSlots = 3;
export const paletteMs = 1100;
export const reducedMs = 300;

const dark: Glow = { x: 0.5, y: 0.4, r: 0.3, l: 0, a: 0, b: 0, k: 0 };

export function targetState({ palette, art, colour }: FieldInputs): FieldState {
  const count = fieldSpec(colour, "dark").glows;
  const swatches = palette.swatches.slice(0, count);
  const top = swatches[0]?.weight ?? 1;
  const glows = Array.from({ length: glowSlots }, (_, i): Glow => {
    const s = swatches[i];
    if (!s) return dark;
    const rel = s.weight / top;
    const lab = lchToLab({ l: 0.62, c: Math.min(s.color.c, 0.16), h: s.color.h });
    return { x: s.at.x, y: Math.min(s.at.y, 0.8), r: 0.2 + 0.14 * rel, l: lab.l, a: lab.a, b: lab.b, k: 0.45 + 0.55 * Math.sqrt(rel) };
  });
  return {
    art: colour === "light" ? null : (art?.lin ?? null),
    glows,
    chroma: { dark: fieldSpec(colour, "dark").chroma, light: fieldSpec(colour, "light").chroma },
    gain: fieldSpec(colour, "dark").gain,
  };
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function lerpGlow(a: Glow, b: Glow, t: number): Glow {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), r: lerp(a.r, b.r, t), l: lerp(a.l, b.l, t), a: lerp(a.a, b.a, t), b: lerp(a.b, b.b, t), k: lerp(a.k, b.k, t) };
}

const permutations = (n: number): number[][] =>
  n <= 1 ? [[0]] : permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));

function cost(a: Glow, b: Glow): number {
  if (a.k <= 0 || b.k <= 0) return 0;
  return Math.hypot(a.l - b.l, a.a - b.a, a.b - b.b) + 0.3 * Math.hypot(a.x - b.x, a.y - b.y);
}

export function matchGlows(from: readonly Glow[], to: readonly Glow[]): { from: Glow[]; to: Glow[] } {
  let best = to.slice();
  let bestCost = Infinity;
  for (const p of permutations(to.length)) {
    const order = p.map((i) => to[i] ?? dark);
    const c = order.reduce((sum, g, i) => sum + cost(from[i] ?? dark, g), 0);
    if (c < bestCost) {
      bestCost = c;
      best = order;
    }
  }
  const f = from.map((g, i) => {
    const t = best[i] ?? dark;
    return g.k <= 0 ? { ...t, k: 0 } : g;
  });
  const t = best.map((g, i) => {
    const s = f[i] ?? dark;
    return g.k <= 0 ? { ...s, k: 0 } : g;
  });
  return { from: f, to: t };
}

function bezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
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

export const ease = bezier(0.25, 0.1, 0.25, 1);

export function startTransition(current: FieldState, next: FieldState, now: number, reduceMotion: boolean): Transition {
  const glide = !reduceMotion;
  const matched = glide ? matchGlows(current.glows, next.glows) : { from: current.glows.slice(), to: next.glows.slice() };
  return { from: { ...current, glows: matched.from }, to: { ...next, glows: matched.to }, t0: now, duration: reduceMotion ? reducedMs : paletteMs, glide };
}

export const settled = (state: FieldState, now: number): Transition => ({ from: state, to: state, t0: now - paletteMs, duration: paletteMs, glide: true });

export function mixAt(tr: Transition, now: number): FieldMix {
  const p = Math.min(1, Math.max(0, (now - tr.t0) / tr.duration));
  const e = ease(p);
  const glows = tr.glide
    ? tr.from.glows.map((g, i) => lerpGlow(g, tr.to.glows[i] ?? dark, e))
    : [...tr.from.glows.map((g) => ({ ...g, k: g.k * (1 - e) })), ...tr.to.glows.map((g) => ({ ...g, k: g.k * e }))];
  return {
    artA: tr.from.art,
    artB: tr.to.art,
    mix: e,
    glows,
    chroma: { dark: lerp(tr.from.chroma.dark, tr.to.chroma.dark, e), light: lerp(tr.from.chroma.light, tr.to.chroma.light, e) },
    gain: lerp(tr.from.gain, tr.to.gain, e),
    done: p >= 1,
  };
}

function lerpArt(a: Float32Array | null, b: Float32Array | null, t: number): Float32Array | null {
  if (a === b) return a;
  if (t >= 1) return b;
  if (t <= 0) return a;
  const n = (a ?? b)?.length ?? 0;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = lerp(a?.[i] ?? 0, b?.[i] ?? 0, t);
  return out;
}

export function stateAt(tr: Transition, now: number): FieldState {
  const m = mixAt(tr, now);
  if (m.done) return tr.to;
  const glows = tr.glide ? m.glows : (m.mix < 0.5 ? tr.from.glows : tr.to.glows);
  return { art: lerpArt(tr.from.art, tr.to.art, m.mix), glows, chroma: m.chroma, gain: m.gain };
}
