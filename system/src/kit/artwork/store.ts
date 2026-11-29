import type { ArtKind, ArtRecipe, ArtworkId } from "./types";

const recipes = new Map<ArtworkId, ArtRecipe>();

export function registerArtwork(id: ArtworkId, recipe: ArtRecipe): void {
  recipes.set(id, recipe);
}

export function artwork(id: ArtworkId, kind: ArtKind): Promise<ImageBitmap> {
  return Promise.reject(new Error(`No painter yet for the ${kind} of ${id}.`));
}
