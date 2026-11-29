import type { Frost, Theme, Tint } from "../look";
import { clamp01, labToLinear, linearToLab, toGamma, toLinear, type Rgb } from "../palette/oklab";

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

export const tintShare: Readonly<Record<Tint, number>> = { off: 0, faint: 0.12, soft: 0.25 };

export interface FrostSpec {
  alpha: number;
  blur: number;
  saturate: number;
}

export const frostSpecs: Readonly<Record<Frost, FrostSpec>> = {
  dense: { alpha: 0.9, blur: 20, saturate: 1.2 },
  clear: { alpha: 0.8, blur: 16, saturate: 1.6 },
  clearer: { alpha: 0.7, blur: 12, saturate: 2 },
};

export interface Veil {
  contrast: number;
  brightness: number;
}

export const veils: Readonly<Record<Theme, Readonly<Record<Frost, Veil>>>> = {
  dark: {
    dense: { contrast: 1, brightness: 0.88 },
    clear: { contrast: 1.25, brightness: 0.52 },
    clearer: { contrast: 0.9, brightness: 0.42 },
  },
  light: {
    dense: { contrast: 1, brightness: 1 },
    clear: { contrast: 0.7, brightness: 1.28 },
    clearer: { contrast: 0.45, brightness: 1.6 },
  },
};

export const veiled = (v: number, { contrast, brightness }: Veil): number => clamp01(clamp01((v - 0.5) * contrast + 0.5) * brightness);

const grey = (l: number): number => toGamma(l ** 3);
const over = (top: number, alpha: number, under: number): number => alpha * top + (1 - alpha) * under;

export interface Lift {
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

export type TextSurface = "panel" | "tray head" | "tray body" | "phone tray head" | "phone tray body" | "float" | "phone bar" | "tooltip";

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

function fieldValues(theme: Theme): number[] {
  const bound = boundFor(theme);
  const cap = fieldChroma[theme];
  const values: number[] = [];
  for (let h = 0; h < 360; h += 3) {
    const r = (h * Math.PI) / 180;
    const [red, green, blue] = fitChroma(bound.at, cap * Math.cos(r), cap * Math.sin(r));
    values.push(toGamma(0.2126 * red + 0.7152 * green + 0.0722 * blue));
  }
  return values;
}

const contentValues = Array.from({ length: 21 }, (_, i) => i / 20);

export interface Dials {
  tint: Tint;
  frost: Frost;
  reduceTransparency: boolean;
}

function behind(surface: TextSurface, theme: Theme, dials: Dials): number[] {
  const { kind, tone } = layers[surface];
  const top = grey(surfaceTones[theme][tone]);
  const share = dials.reduceTransparency ? 0 : tintShare[dials.tint];
  const tinted = (t: number): number[] => fieldValues(theme).map((f) => over(t, 1 - share, f));
  if (kind === "solid") return [top];
  if (kind === "tinted") return tinted(top);
  if (kind === "lift") return tinted(grey(surfaceTones[theme].panel)).map((p) => lifted(liftFor(theme, tone), p));
  if (dials.reduceTransparency) return [top];
  const { alpha } = frostSpecs[dials.frost];
  const veil = veils[theme][dials.frost];
  return contentValues.map((c) => over(top, alpha, veiled(c, veil)));
}

const contrast = (y1: number, y2: number): number => (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);

export function worstContrast(surface: TextSurface, theme: Theme, dials: Dials): number {
  const ink = mutedInk[theme] ** 3;
  return Math.min(...behind(surface, theme, dials).map((v) => contrast(ink, toLinear(v))));
}
