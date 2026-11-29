import type { Oklch, Palette } from "./palette/palette";

export type Theme = "dark" | "light";
export type Tint = "off" | "faint" | "soft";
export type Frost = "dense" | "clear" | "clearer";
export type LightKind = "precious" | "alive";

export const themes = ["dark", "light"] as const satisfies readonly Theme[];
export const tints = ["off", "faint", "soft"] as const satisfies readonly Tint[];
export const frosts = ["dense", "clear", "clearer"] as const satisfies readonly Frost[];

export interface LightColour {
  wash: Oklch;
  rim: Oklch;
  hot: Oklch;
}

const neutralLight: Record<Theme, LightColour> = {
  dark: { wash: { l: 0.93, c: 0, h: 250 }, rim: { l: 0.97, c: 0, h: 250 }, hot: { l: 1, c: 0, h: 250 } },
  light: { wash: { l: 0.66, c: 0.1, h: 258 }, rim: { l: 0.58, c: 0.13, h: 258 }, hot: { l: 0.5, c: 0.15, h: 258 } },
};

const clampC = (c: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, c));

export function lightColour(source: Palette | Oklch, theme: Theme): LightColour {
  const key = "key" in source ? (source.colourless ? null : source.key) : source;
  if (!key || key.c < 0.02) return neutralLight[theme];
  const h = key.h;
  if (theme === "dark") {
    const c = clampC(key.c, 0.05, 0.11);
    return { wash: { l: 0.86, c, h }, rim: { l: 0.9, c: c * 0.75, h }, hot: { l: 0.98, c: c * 0.25, h } };
  }
  const c = clampC(key.c, 0.07, 0.14);
  return { wash: { l: 0.68, c, h }, rim: { l: 0.6, c: c * 1.1, h }, hot: { l: 0.52, c: c * 1.15, h } };
}
