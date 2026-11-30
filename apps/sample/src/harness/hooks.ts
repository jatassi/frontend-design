import { artworkSettled, freezeLight, lightStats, probeStage, type LightStats, type Point, type StageProbe } from "@jatassi/kit";
import { pause, seek } from "./clock";
import { getHarness, setHarness, type HarnessState } from "./store";

interface KitHooks {
  state(): HarnessState;
  set(patch: Partial<HarnessState>): void;
  seek(seconds: number): void;
  freeze(): void;
  forceStage(mode: "css" | null): void;
  reduceMotion(on: boolean | null): void;
  reduceTransparency(on: boolean | null): void;
  probe(points?: readonly Point[]): StageProbe;
  artSettled(): Promise<void>;
  light: { freeze(seconds: number | null): void; stats(): LightStats };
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
    light: { freeze: freezeLight, stats: lightStats },
  };
}
