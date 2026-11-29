import { getEnv } from "./env";
import type { Point, StageProbe } from "./model";

export function probeStage(points: readonly Point[] = []): StageProbe {
  return { mode: getEnv().mode, frames: 0, rung: 0, samples: [], at: points.map(() => Number.NaN) };
}
