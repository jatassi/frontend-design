import { useEffect, useState, useSyncExternalStore } from "react";
import { artworkPalette, peekPalette } from "../palette/sample";
import type { Palette } from "../palette/palette";
import type { Scene } from "../stage/model";
import { createStage } from "../stage/stage";
import { createAmbient, type Ambient, type AmbientOptions, type AmbientSource } from "./ambient";

export type { AmbientOptions, AmbientSource } from "./ambient";

let store: Ambient | null = null;

export function ambient(): Ambient {
  store ??= createAmbient({
    resolve: (id) => peekPalette(id) ?? artworkPalette(id),
    apply: (scene) => createStage().setScene(scene),
    later(fn, ms) {
      const timer = setTimeout(fn, ms);
      return () => clearTimeout(timer);
    },
  });
  return store;
}

let ranks = 0;
let ids = 0;

const keyOf = (s: AmbientSource): string => (s.kind === "neutral" ? "neutral" : `${s.id}${s.failed ? ":failed" : ""}`);

export function useAmbient(source: AmbientSource, opts?: AmbientOptions): void {
  const [slot] = useState(() => ({ id: ++ids, rank: ++ranks }));
  const key = keyOf(source);
  const returnDelay = opts?.returnDelay ?? 0;
  useEffect(() => {
    ambient().claim(slot.id, slot.rank, source);
    return () => ambient().release(slot.id, returnDelay);
  }, [slot, key, returnDelay]);
}

const subscribe = (fn: () => void): (() => void) => ambient().subscribe(fn);
const getScene = (): Scene => ambient().scene();

export function useAmbientScene(): Scene {
  return useSyncExternalStore(subscribe, getScene, getScene);
}

export function useAmbientPalette(): Palette {
  return useAmbientScene().palette;
}
