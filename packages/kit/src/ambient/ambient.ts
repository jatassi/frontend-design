import type { ArtworkId } from "../artwork/types";
import { neutralPalette, type Palette } from "../palette/palette";
import type { Scene } from "../stage/model";

export type AmbientSource = { kind: "neutral" } | { kind: "artwork"; id: ArtworkId; failed?: boolean | undefined };

export interface AmbientOptions {
  returnDelay?: number | undefined;
}

export interface AmbientDeps {
  resolve(id: ArtworkId): Palette | Promise<Palette>;
  apply(scene: Scene): void;
  later(fn: () => void, ms: number): () => void;
}

export interface Ambient {
  claim(id: number, rank: number, source: AmbientSource): void;
  release(id: number, returnDelay: number): void;
  scene(): Scene;
  subscribe(fn: () => void): () => void;
}

interface Claim {
  rank: number;
  source: AmbientSource;
  leaving: (() => void) | null;
}

const neutralScene: Scene = { palette: neutralPalette, backdrop: null };

const artOf = (source: AmbientSource | undefined): ArtworkId | null =>
  source?.kind === "artwork" && !source.failed ? source.id : null;

export function createAmbient(deps: AmbientDeps): Ambient {
  const claims = new Map<number, Claim>();
  const listeners = new Set<() => void>();
  let wanted: ArtworkId | null = null;
  let applied: Scene = neutralScene;

  const show = (scene: Scene): void => {
    applied = scene;
    deps.apply(scene);
    for (const fn of listeners) fn();
  };

  function winner(): AmbientSource | undefined {
    let best: Claim | undefined;
    for (const c of claims.values()) if (!best || c.rank > best.rank) best = c;
    return best?.source;
  }

  function settle(): void {
    const next = artOf(winner());
    if (next === wanted) return;
    wanted = next;
    if (next === null) return show(neutralScene);
    const resolved = deps.resolve(next);
    if (!(resolved instanceof Promise)) return show({ palette: resolved, backdrop: next });
    resolved.then(
      (palette) => wanted === next && show({ palette, backdrop: next }),
      () => wanted === next && show(neutralScene),
    );
  }

  return {
    claim(id, rank, source) {
      const prev = claims.get(id);
      prev?.leaving?.();
      claims.set(id, { rank, source, leaving: null });
      settle();
    },
    release(id, returnDelay) {
      const c = claims.get(id);
      if (!c) return;
      c.leaving?.();
      c.leaving = deps.later(() => {
        claims.delete(id);
        settle();
      }, returnDelay);
    },
    scene: () => applied,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
