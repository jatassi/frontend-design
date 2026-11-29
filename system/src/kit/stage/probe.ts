import type { Point, StageProbe } from "./model";
import { createStage } from "./stage";

export function probeStage(points: readonly Point[] = []): StageProbe {
  return createStage().probe(points);
}
