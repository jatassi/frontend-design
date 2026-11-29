import type { Oklch, Palette } from "./palette/palette";

export type ColourReach = "light" | "ground" | "glass" | "spill";
export type GlassReach = "floats" | "chrome" | "all";
export type Theme = "dark" | "light";

export const colourReaches = ["light", "ground", "glass", "spill"] as const satisfies readonly ColourReach[];
export const glassReaches = ["floats", "chrome", "all"] as const satisfies readonly GlassReach[];
export const themes = ["dark", "light"] as const satisfies readonly Theme[];

export type VariantId = "room" | "window" | "liquid";
export interface Variant {
  id: VariantId;
  key: "1" | "2" | "3";
  name: string;
  colour: ColourReach;
  glass: GlassReach;
}

export const variants = [
  { id: "room", key: "1", name: "Room", colour: "ground", glass: "floats" },
  { id: "window", key: "2", name: "Window", colour: "glass", glass: "chrome" },
  { id: "liquid", key: "3", name: "Liquid", colour: "spill", glass: "all" },
] as const satisfies readonly Variant[];

export function presetOf(colour: ColourReach, glass: GlassReach): Variant | undefined {
  return variants.find((v) => v.colour === colour && v.glass === glass);
}

export interface ToneBounds {
  bound: "ceiling" | "floor";
  ground: number;
  glass: number;
  stage: number;
  scrim: number;
  art: number;
}

export interface FieldSpec {
  chroma: number;
  gain: number;
  glows: 0 | 2 | 3;
  tone: ToneBounds;
}

const chromaCap: Record<Theme, Record<ColourReach, number>> = {
  dark: { light: 0, ground: 0.06, glass: 0.08, spill: 0.11 },
  light: { light: 0, ground: 0.035, glass: 0.05, spill: 0.07 },
};

const fieldGain: Record<ColourReach, number> = { light: 1, ground: 0.8, glass: 1.5, spill: 2.6 };

const toneBounds: Record<Theme, ToneBounds> = {
  dark: { bound: "ceiling", ground: 0.34, glass: 0.27, stage: 0.42, scrim: 0.34, art: 0.8 },
  light: { bound: "floor", ground: 0.9, glass: 0.93, stage: 0.9, scrim: 0.9, art: 0.3 },
};

export const artChroma = 0.22;

export function fieldSpec(colour: ColourReach, theme: Theme): FieldSpec {
  return {
    chroma: chromaCap[theme][colour],
    gain: fieldGain[colour],
    glows: colour === "light" ? 0 : colour === "spill" ? 3 : 2,
    tone: toneBounds[theme],
  };
}

export interface CanvasGlassDials {
  tint: number;
  bezel: number;
  refract: number;
  lod: number;
}

export interface GlassDials {
  panel: (CanvasGlassDials & { heroLod: number }) | null;
  capsule: Omit<CanvasGlassDials, "tint" | "lod"> | null;
  specular: number;
  specularBezelOnly: boolean;
}

const dials: Record<GlassReach, GlassDials> = {
  floats: { panel: null, capsule: null, specular: 0, specularBezelOnly: true },
  chrome: {
    panel: { tint: 0.56, bezel: 12, refract: 9, lod: 3, heroLod: 0 },
    capsule: null,
    specular: 0.11,
    specularBezelOnly: true,
  },
  all: {
    panel: { tint: 0.36, bezel: 18, refract: 14, lod: 3, heroLod: 3 },
    capsule: { bezel: 8, refract: 8 },
    specular: 0.5,
    specularBezelOnly: false,
  },
};

export const glassDials = (glass: GlassReach): GlassDials => dials[glass];

export type WorkLayout = "poster" | "window" | "stage";

export function workLayout(glass: GlassReach): WorkLayout {
  return glass === "floats" ? "poster" : glass === "chrome" ? "window" : "stage";
}

export type LightKind = "precious" | "alive" | "dangerous";

const statusLight: Record<Theme, Record<LightKind, Oklch>> = {
  dark: {
    precious: { l: 0.75, c: 0.14, h: 155 },
    alive: { l: 0.85, c: 0.03, h: 250 },
    dangerous: { l: 0.66, c: 0.17, h: 25 },
  },
  light: {
    precious: { l: 0.66, c: 0.16, h: 155 },
    alive: { l: 0.64, c: 0.12, h: 250 },
    dangerous: { l: 0.6, c: 0.2, h: 25 },
  },
};

const dangerHue = 25;
const hueGap = (a: number, b: number): number => {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
};

function artLight(color: Oklch, theme: Theme): Oklch {
  if (hueGap(color.h, dangerHue) <= 25) return theme === "dark" ? { l: 0.9, c: 0.02, h: 70 } : { l: 0.72, c: 0.1, h: 75 };
  if (theme === "dark") return { l: 0.75, c: Math.min(Math.max(color.c, 0.08), 0.16), h: color.h };
  return { l: 0.66, c: Math.min(Math.max(color.c, 0.12), 0.17), h: color.h };
}

export function lightTint(kind: LightKind, colour: ColourReach, palette: Palette, theme: Theme): readonly Oklch[] {
  if (kind === "dangerous" || colour === "ground" || palette.colourless) return [statusLight[theme][kind]];
  if (colour === "spill") return palette.swatches.slice(0, 3).map((s) => artLight(s.color, theme));
  return [artLight(palette.key, theme)];
}

export function brandTint(colour: ColourReach, palette: Palette): Oklch | null {
  if ((colour !== "glass" && colour !== "spill") || palette.colourless) return null;
  return { l: 0.75, c: 0.12, h: palette.key.h };
}
