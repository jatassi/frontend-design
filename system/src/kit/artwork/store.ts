import { artSize, paint, type ArtSize } from "./paint";
import type { ArtKind, ArtRecipe, ArtworkId, Stop } from "./types";

const FONT_TIMEOUT = 1500;

const recipes = new Map<ArtworkId, ArtRecipe>();
const bitmaps = new Map<string, Promise<ImageBitmap>>();
const painted = new Map<string, ImageBitmap>();
const latest = new Map<string, ImageBitmap>();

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
let pending = 0;
const waiters = new Set<() => void>();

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

function track<T>(p: Promise<T>): Promise<T> {
  pending++;
  const done = (): void => {
    pending--;
    if (pending > 0) return;
    for (const w of waiters) w();
    waiters.clear();
  };
  p.then(done, done);
  return p;
}

const keyOf = (name: string, kind: ArtKind, size: ArtSize): string => `${kind}:${name}:${size.w}x${size.h}`;

function painting(name: string, kind: ArtKind, size: ArtSize, recipe: ArtRecipe | undefined): Promise<ImageBitmap> {
  const key = keyOf(name, kind, size);
  let p = bitmaps.get(key);
  if (!p) {
    p = recipe
      ? track(
          fontGate().then(() =>
            enqueue(() => {
              const canvas = paint(recipe, kind, size);
              return createImageBitmap(canvas).then((bitmap) => {
                canvas.width = 0;
                canvas.height = 0;
                painted.set(key, bitmap);
                latest.set(`${kind}:${name}`, bitmap);
                return bitmap;
              });
            }),
          ),
        )
      : Promise.reject(new Error(`No artwork is registered for ${name}.`));
    bitmaps.set(key, p);
  }
  return p;
}

export function artwork(id: ArtworkId, kind: ArtKind, size: ArtSize = artSize[kind]): Promise<ImageBitmap> {
  return painting(id, kind, size, recipes.get(id));
}

export const peekArtwork = (id: ArtworkId, kind: ArtKind, size: ArtSize = artSize[kind]): ImageBitmap | undefined => painted.get(keyOf(id, kind, size));

export const peekAnyArtwork = (name: string, kind: ArtKind): ImageBitmap | undefined => latest.get(`${kind}:${name}`);

const grey = (l: number): Stop[1] => ({ l, c: 0, h: 0 });

function titleCard(title: string): ArtRecipe {
  return {
    title,
    seed: [...title].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) | 0, 7),
    layers: [
      { kind: "sky", stops: [[0, grey(0.3)], [0.6, grey(0.21)], [1, grey(0.16)]] },
      { kind: "glow", at: { x: 0.12, y: 0.3 }, r: 0.7, color: grey(0.42), strength: 0.35 },
      { kind: "ruled", gap: 0.042, color: grey(0.3) },
    ],
    vignette: 0.4,
    grain: 0.05,
    type: { place: "top", align: "start", size: 0.125, weight: 600, color: grey(0.94) },
  };
}

export function titleCardArtwork(title: string, size: ArtSize = artSize.poster): Promise<ImageBitmap> {
  return painting(`title:${title}`, "poster", size, titleCard(title));
}

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));

export async function artworkSettled(): Promise<void> {
  for (;;) {
    await frame();
    await frame();
    if (pending === 0) return;
    await new Promise<void>((r) => waiters.add(r));
  }
}
