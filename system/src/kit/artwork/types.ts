import type { Oklch } from "../palette/palette";

declare const artworkBrand: unique symbol;
export type ArtworkId = string & { readonly [artworkBrand]: "ArtworkId" };
export const artworkId = (id: string): ArtworkId => id as ArtworkId;

export type ArtKind = "poster" | "backdrop";

export interface ArtDisc {
  kind: "sun" | "moon";
  color: Oklch;
  at: { x: number; y: number };
  r: number;
}

export interface ArtRecipe {
  title: string;
  seed: number;
  colors: readonly [Oklch, ...Oklch[]];
  disc?: ArtDisc;
  ridges?: number;
  grain?: number;
}
