import { labToLinear, linearToLab, toGamma, toLinear, type Rgb } from "../palette/oklab";
import { fieldSpec, workLayout, type ColourReach, type GlassReach, type Theme, type Variant } from "../variant";
import { resolveMaterial } from "./materials";
import type { Device, Env, Material, StageMode, SurfaceRole, SurfaceSpec } from "./model";

export interface Bound {
  kind: "ceiling" | "floor";
  at: number;
}

export type Region = "ground" | "glass" | "stage" | "scrim" | "art";

export const knee = 0.8;

export function boundFor(theme: Theme, region: Region): Bound {
  const { tone } = fieldSpec("ground", theme);
  return { kind: tone.bound, at: tone[region] };
}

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
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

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

export const luminance = ([r, g, b]: Rgb): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export const lightnessOf = ([r, g, b]: Rgb): number => linearToLab(r, g, b).l;
export const contrast = (y1: number, y2: number): number => (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);

export function worstField(theme: Theme, colour: ColourReach, region: Region): Rgb {
  const bound = boundFor(theme, region);
  const cap = fieldSpec(colour, theme).chroma;
  let worst: Rgb = fitChroma(bound.at, 0, 0);
  for (let h = 0; h < 360; h += 3) {
    const r = (h * Math.PI) / 180;
    const rgb = fitChroma(bound.at, cap * Math.cos(r), cap * Math.sin(r));
    const brighter = luminance(rgb) > luminance(worst);
    if (bound.kind === "ceiling" ? brighter : !brighter) worst = rgb;
  }
  return worst;
}

export type ToneName = "ground" | "panel" | "band" | "content" | "overlay" | "well";

export const surfaceTones: Readonly<Record<Theme, Readonly<Record<ToneName, number>>>> = {
  dark: { ground: 0.15, panel: 0.182, band: 0.214, content: 0.246, overlay: 0.278, well: 0.13 },
  light: { ground: 0.955, panel: 1, band: 0.968, content: 1, overlay: 1, well: 0.975 },
};

export const mutedInk: Readonly<Record<Theme, number>> = { dark: 0.72, light: 0.45 };

type AlphaName = "alpha" | "panel" | "tray" | "stage";

export const glassAlpha: Readonly<Record<GlassReach, Readonly<Record<AlphaName, number>>>> = {
  floats: { alpha: 0.9, panel: 0.9, tray: 0.9, stage: 0.9 },
  chrome: { alpha: 0.72, panel: 0.8, tray: 0.9, stage: 0.9 },
  all: { alpha: 0.62, panel: 0.72, tray: 0.55, stage: 0.72 },
};

interface RoleTone {
  tone: ToneName;
  alpha: AlphaName;
  solid?: ToneName;
}

const roleTones: Readonly<Record<SurfaceRole, RoleTone>> = {
  topbar: { tone: "ground", alpha: "alpha" },
  sidebar: { tone: "panel", alpha: "panel" },
  panel: { tone: "panel", alpha: "panel" },
  tray: { tone: "band", alpha: "tray" },
  card: { tone: "content", alpha: "tray" },
  capsule: { tone: "overlay", alpha: "alpha", solid: "well" },
  float: { tone: "overlay", alpha: "alpha" },
  toast: { tone: "overlay", alpha: "alpha" },
  dialog: { tone: "overlay", alpha: "alpha" },
  tooltip: { tone: "overlay", alpha: "alpha" },
  sheet: { tone: "overlay", alpha: "alpha" },
  "m-topbar": { tone: "ground", alpha: "alpha" },
  "m-tabbar": { tone: "ground", alpha: "alpha" },
  art: { tone: "ground", alpha: "alpha" },
  scrim: { tone: "ground", alpha: "alpha" },
};

export const textRoles: readonly SurfaceRole[] = (Object.keys(roleTones) as SurfaceRole[]).filter((r) => r !== "art");

const grey = (l: number): Rgb => {
  const y = l ** 3;
  return [y, y, y];
};

function behind(role: SurfaceRole, material: Material, glass: GlassReach, theme: Theme, colour: ColourReach, stage: boolean): Rgb {
  const { tone, alpha, solid } = roleTones[role];
  const tones = surfaceTones[theme];
  if (material === "none") return worstField(theme, colour, stage ? "scrim" : "ground");
  if (material === "canvas") return worstField(theme, colour, role === "scrim" ? "scrim" : "glass");
  if (material === "solid") return grey(tones[solid ?? tone]);
  const a = stage && alpha === "tray" ? glassAlpha[glass].stage : glassAlpha[glass][alpha];
  const under = worstField(theme, colour, stage ? "stage" : "ground");
  const top = grey(tones[tone]);
  const over = (t: number, u: number): number => toLinear(a * toGamma(t) + (1 - a) * toGamma(u));
  return [over(top[0], under[0]), over(top[1], under[1]), over(top[2], under[2])];
}

const modes: readonly StageMode[] = ["gl", "css"];
const devices: readonly Device[] = ["desktop", "phone"];
const motions: readonly NonNullable<SurfaceSpec["motion"]>[] = ["static", "scrolls"];

export function worstContrast(role: SurfaceRole, variant: Pick<Variant, "colour" | "glass">, theme: Theme): number {
  const ink = luminance(grey(mutedInk[theme]));
  const stages = workLayout(variant.glass) === "stage" ? [false, true] : [false];
  let worst = Infinity;
  for (const mode of modes)
    for (const device of devices)
      for (const motion of motions)
        for (const stage of stages) {
          const env: Env = { mode, engine: "blink", device, reduceMotion: false, reduceTransparency: false };
          const material = resolveMaterial({ role, motion, stage }, variant.glass, env);
          const y = luminance(behind(role, material, variant.glass, theme, variant.colour, stage));
          worst = Math.min(worst, contrast(ink, y));
        }
  return worst;
}

const srgbL = (r: number, g: number, b: number): number => linearToLab(toLinear(r), toLinear(g), toLinear(b)).l;

export function cssBrightness(srgb: Uint8ClampedArray, bound: Bound): number {
  const top = (s: number): number => {
    let max = 0;
    for (let i = 0; i < srgb.length; i += 4)
      max = Math.max(max, srgbL(Math.min(1, ((srgb[i] ?? 0) / 255) * s), Math.min(1, ((srgb[i + 1] ?? 0) / 255) * s), Math.min(1, ((srgb[i + 2] ?? 0) / 255) * s)));
    return max;
  };
  let lo = 0;
  let hi = 4;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (top(mid) <= bound.at) lo = mid;
    else hi = mid;
  }
  return lo;
}

export function cssStainOpacity(srgb: Uint8ClampedArray, groundL: number, bound: Bound): number {
  const g = toGamma(groundL ** 3);
  const bottom = (o: number): number => {
    let min = 1;
    for (let i = 0; i < srgb.length; i += 4) {
      const m = (c: number): number => g * (1 - o + (o * c) / 255);
      min = Math.min(min, srgbL(m(srgb[i] ?? 0), m(srgb[i + 1] ?? 0), m(srgb[i + 2] ?? 0)));
    }
    return min;
  };
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (bottom(mid) >= bound.at) lo = mid;
    else hi = mid;
  }
  return lo;
}
