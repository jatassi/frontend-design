import type { Theme } from "../look";
import { clamp01, labToLinear, lchToLinear, linearToLab, toGamma, toLinear, type Rgb } from "../palette/oklab";
import type { Oklch } from "../palette/palette";

export interface Bound {
  kind: "ceiling" | "floor";
  at: number;
}

export const knee = 0.8;

const fieldBound: Readonly<Record<Theme, Bound>> = {
  dark: { kind: "ceiling", at: 0.34 },
  light: { kind: "floor", at: 0.9 },
};

export const boundFor = (theme: Theme): Bound => fieldBound[theme];

export const fieldChroma: Readonly<Record<Theme, number>> = { dark: 0.06, light: 0.035 };

export function compressL(l: number, bound: Bound): number {
  if (bound.kind === "ceiling") {
    const k = knee * bound.at;
    return l <= k ? l : k + (bound.at - k) * (1 - Math.exp(-(l - k) / (bound.at - k)));
  }
  const depth = 1 - l;
  const max = 1 - bound.at;
  const k = knee * max;
  return depth <= k ? l : 1 - (k + (max - k) * (1 - Math.exp(-(depth - k) / (max - k))));
}

const inGamut = (rgb: Rgb): boolean => rgb.every((v) => v >= 0 && v <= 1);

export function fitChroma(l: number, a: number, b: number): Rgb {
  let rgb = labToLinear({ l, a, b });
  if (!inGamut(rgb)) {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(labToLinear({ l, a: a * mid, b: b * mid }))) lo = mid;
      else hi = mid;
    }
    rgb = labToLinear({ l, a: a * lo, b: b * lo });
  }
  return [clamp01(rgb[0]), clamp01(rgb[1]), clamp01(rgb[2])];
}

export function toneMap(lin: Rgb, bound: Bound, chromaCap: number): Rgb {
  const lab = linearToLab(Math.max(lin[0], 0), Math.max(lin[1], 0), Math.max(lin[2], 0));
  const l = Math.min(compressL(lab.l, bound), 1);
  const c = Math.hypot(lab.a, lab.b);
  const s = c > chromaCap ? chromaCap / c : 1;
  return fitChroma(l, lab.a * s, lab.b * s);
}

export type ToneName = "ground" | "panel" | "band" | "content" | "overlay" | "well";

export const surfaceTones: Readonly<Record<Theme, Readonly<Record<ToneName, number>>>> = {
  dark: { ground: 0.15, panel: 0.182, band: 0.214, content: 0.246, overlay: 0.278, well: 0.13 },
  light: { ground: 0.955, panel: 1, band: 0.968, content: 1, overlay: 1, well: 0.975 },
};

export const mutedInk: Readonly<Record<Theme, number>> = { dark: 0.72, light: 0.45 };

export const tintShare = 0.25;

export const frostSpec = { alpha: 0.7, blur: 12, saturate: 2 } as const;

interface Veil {
  contrast: number;
  brightness: number;
}

export const veils: Readonly<Record<Theme, Veil>> = {
  dark: { contrast: 0.9, brightness: 0.42 },
  light: { contrast: 0.45, brightness: 1.6 },
};

const veiled = (v: number, { contrast, brightness }: Veil): number => clamp01(clamp01((v - 0.5) * contrast + 0.5) * brightness);

const grey = (l: number): number => toGamma(l ** 3);
const over = (top: number, alpha: number, under: number): number => alpha * top + (1 - alpha) * under;

interface Lift {
  ink: 0 | 1;
  alpha: number;
}

export function liftFor(theme: Theme, tone: ToneName): Lift {
  const base = grey(surfaceTones[theme].panel);
  const want = grey(surfaceTones[theme][tone]);
  if (want >= base) return { ink: 1, alpha: base >= 1 ? 0 : (want - base) / (1 - base) };
  return { ink: 0, alpha: (base - want) / base };
}

export const lifted = (lift: Lift, under: number): number => over(lift.ink, lift.alpha, under);

type TextSurface = "panel" | "tray head" | "tray body" | "phone tray head" | "phone tray body" | "float" | "phone bar" | "tooltip";

type Layer = { kind: "tinted" | "lift" | "frost" | "solid"; tone: ToneName };

const layers: Readonly<Record<TextSurface, Layer>> = {
  panel: { kind: "tinted", tone: "panel" },
  "tray head": { kind: "lift", tone: "band" },
  "tray body": { kind: "lift", tone: "content" },
  "phone tray head": { kind: "tinted", tone: "band" },
  "phone tray body": { kind: "tinted", tone: "content" },
  float: { kind: "frost", tone: "overlay" },
  "phone bar": { kind: "frost", tone: "ground" },
  tooltip: { kind: "solid", tone: "overlay" },
};

export const textSurfaces = Object.keys(layers) as readonly TextSurface[];

export type StatusTone = "ok" | "bad" | "run" | "info";

export const statusTones = ["ok", "bad", "run", "info"] as const satisfies readonly StatusTone[];

export interface Tint extends Oklch {
  alpha: number;
}

export const statusTint: Readonly<Record<Theme, Readonly<Record<StatusTone, Tint>>>> = {
  dark: {
    ok: { l: 0.72, c: 0.12, h: 155, alpha: 0.16 },
    bad: { l: 0.65, c: 0.17, h: 25, alpha: 0.16 },
    run: { l: 0.75, c: 0.13, h: 75, alpha: 0.16 },
    info: { l: 0.68, c: 0.13, h: 260, alpha: 0.16 },
  },
  light: {
    ok: { l: 0.6, c: 0.14, h: 155, alpha: 0.12 },
    bad: { l: 0.58, c: 0.19, h: 25, alpha: 0.1 },
    run: { l: 0.7, c: 0.15, h: 70, alpha: 0.14 },
    info: { l: 0.55, c: 0.15, h: 260, alpha: 0.1 },
  },
};

export const statusText: Readonly<Record<Theme, Readonly<Record<StatusTone, Oklch>>>> = {
  dark: {
    ok: { l: 0.79, c: 0.13, h: 159 },
    bad: { l: 0.79, c: 0.12, h: 25 },
    run: { l: 0.81, c: 0.12, h: 77 },
    info: { l: 0.79, c: 0.1, h: 267 },
  },
  light: {
    ok: { l: 0.41, c: 0.1, h: 155 },
    bad: { l: 0.44, c: 0.16, h: 25 },
    run: { l: 0.43, c: 0.09, h: 70 },
    info: { l: 0.42, c: 0.14, h: 260 },
  },
};

export const badSolid: Readonly<Record<Theme, Oklch>> = {
  dark: { l: 0.56, c: 0.19, h: 25 },
  light: { l: 0.58, c: 0.19, h: 25 },
};

export const onBad: Oklch = { l: 0.99, c: 0, h: 0 };

type Gamma = readonly [number, number, number];

const flat = (v: number): Gamma => [v, v, v];
const mix = (top: Gamma, alpha: number, under: Gamma): Gamma => [over(top[0], alpha, under[0]), over(top[1], alpha, under[1]), over(top[2], alpha, under[2])];
const gammaOf = (colour: Oklch): Gamma => {
  const [r, g, b] = lchToLinear(colour);
  return [toGamma(r), toGamma(g), toGamma(b)];
};
const luminance = ([r, g, b]: Gamma): number => 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

function fieldValues(theme: Theme): Gamma[] {
  const bound = boundFor(theme);
  const cap = fieldChroma[theme];
  const values: Gamma[] = [];
  for (let h = 0; h < 360; h += 3) {
    const r = (h * Math.PI) / 180;
    const [red, green, blue] = fitChroma(bound.at, cap * Math.cos(r), cap * Math.sin(r));
    values.push([toGamma(red), toGamma(green), toGamma(blue)]);
  }
  return values;
}

const contentValues = Array.from({ length: 21 }, (_, i) => i / 20);

function behind(surface: TextSurface, theme: Theme, reduceTransparency: boolean): Gamma[] {
  const { kind, tone } = layers[surface];
  const top = flat(grey(surfaceTones[theme][tone]));
  const share = reduceTransparency ? 0 : tintShare;
  const tinted = (t: Gamma): Gamma[] => fieldValues(theme).map((f) => mix(t, 1 - share, f));
  if (kind === "solid") return [top];
  if (kind === "tinted") return tinted(top);
  if (kind === "lift") {
    const lift = liftFor(theme, tone);
    return tinted(flat(grey(surfaceTones[theme].panel))).map((p) => mix(flat(lift.ink), lift.alpha, p));
  }
  if (reduceTransparency) return [top];
  return contentValues.map((c) => mix(top, frostSpec.alpha, flat(veiled(c, veils[theme]))));
}

const ratio = (y1: number, y2: number): number => (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);

export const contrast = (a: Oklch, b: Oklch): number => ratio(luminance(gammaOf(a)), luminance(gammaOf(b)));

export function worstContrast(surface: TextSurface, theme: Theme, reduceTransparency: boolean, ink: Oklch = { l: mutedInk[theme], c: 0, h: 0 }, tint?: Tint): number {
  const text = luminance(gammaOf(ink));
  const wash = tint === undefined ? null : { colour: gammaOf(tint), alpha: tint.alpha };
  return Math.min(...behind(surface, theme, reduceTransparency).map((v) => ratio(text, luminance(wash ? mix(wash.colour, wash.alpha, v) : v))));
}
