import { artworkSettled, probeStage, type Point, type StageProbe } from "../../kit";
import { pause, seek } from "./clock";
import { getHarness, setHarness, type HarnessState } from "./store";

export interface KitHooks {
  state(): HarnessState;
  set(patch: Partial<HarnessState>): void;
  seek(seconds: number): void;
  freeze(): void;
  forceStage(mode: "css" | null): void;
  reduceMotion(on: boolean | null): void;
  reduceTransparency(on: boolean | null): void;
  probe(points?: readonly Point[]): StageProbe;
  artSettled(): Promise<void>;
}

declare global {
  interface Window {
    __kit: KitHooks;
  }
}

export function installHooks(): void {
  window.__kit = {
    state: getHarness,
    set: setHarness,
    seek,
    freeze: pause,
    forceStage: (mode) => setHarness({ overrides: { forceMode: mode ?? undefined } }),
    reduceMotion: (on) => setHarness({ overrides: { reduceMotion: on ?? undefined } }),
    reduceTransparency: (on) => setHarness({ overrides: { reduceTransparency: on ?? undefined } }),
    probe: probeStage,
    artSettled: artworkSettled,
  };
}
