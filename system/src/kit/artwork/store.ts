import { paint } from "./paint";
import type { ArtKind, ArtRecipe, ArtworkId } from "./types";

const FONT_TIMEOUT = 1500;

const recipes = new Map<ArtworkId, ArtRecipe>();
const bitmaps = new Map<string, Promise<ImageBitmap>>();
const painted = new Map<string, ImageBitmap>();

export function registerArtwork(id: ArtworkId, recipe: ArtRecipe): void {
  recipes.set(id, recipe);
}

export const hasArtwork = (id: ArtworkId): boolean => recipes.has(id);

let fonts: Promise<void> | null = null;

export function fontGate(): Promise<void> {
  fonts ??= Promise.race([
    Promise.all(([400, 500, 600] as const).map((w) => document.fonts.load(`${w} 64px Geist`))),
    new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT)),
  ]).then(
    () => undefined,
    () => undefined,
  );
  return fonts;
}

const queue: (() => void)[] = [];
let draining = false;

function drain(): void {
  const job = queue.shift();
  if (!job) {
    draining = false;
    return;
  }
  job();
  setTimeout(drain, 0);
}

function enqueue<T>(work: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    queue.push(() => void work().then(resolve, reject));
    if (!draining) {
      draining = true;
      setTimeout(drain, 0);
    }
  });
}

export function artwork(id: ArtworkId, kind: ArtKind): Promise<ImageBitmap> {
  const key = `${kind}:${id}`;
  let p = bitmaps.get(key);
  if (!p) {
    const recipe = recipes.get(id);
    p = recipe
      ? fontGate().then(() =>
          enqueue(() => {
            const canvas = paint(recipe, kind);
            return createImageBitmap(canvas).then((bitmap) => {
              canvas.width = 0;
              canvas.height = 0;
              painted.set(key, bitmap);
              return bitmap;
            });
          }),
        )
      : Promise.reject(new Error(`No artwork is registered for ${id}.`));
    bitmaps.set(key, p);
  }
  return p;
}

export const peekArtwork = (id: ArtworkId, kind: ArtKind): ImageBitmap | undefined => painted.get(`${kind}:${id}`);
