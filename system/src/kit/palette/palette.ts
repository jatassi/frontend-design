import type { ArtworkId } from "../artwork/types";

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export interface Swatch {
  color: Oklch;
  weight: number;
  at: { x: number; y: number };
}

export interface Palette {
  source: ArtworkId | "neutral";
  key: Oklch;
  swatches: readonly Swatch[];
  meanL: number;
  colourless: boolean;
}

export const neutralPalette: Palette = {
  source: "neutral",
  key: { l: 0.5, c: 0, h: 250 },
  swatches: [{ color: { l: 0.5, c: 0, h: 250 }, weight: 1, at: { x: 0.5, y: 0.5 } }],
  meanL: 0.5,
  colourless: true,
};

export const oklchCss = ({ l, c, h }: Oklch, alpha = 1): string =>
  alpha === 1 ? `oklch(${l} ${c} ${h})` : `oklch(${l} ${c} ${h} / ${alpha})`;
