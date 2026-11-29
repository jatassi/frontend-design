import { setEnvOverrides } from "./env";
import type { StageConfig } from "./model";

let config: StageConfig = { colour: "ground", glass: "floats", theme: "dark" };
const listeners = new Set<() => void>();

export const getStageConfig = (): StageConfig => config;

export function subscribeStageConfig(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function configureStage(next: StageConfig): void {
  config = next;
  setEnvOverrides(next.overrides ?? {});
  for (const fn of listeners) fn();
}
