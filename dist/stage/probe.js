import { createStage } from "./stage.js";
// src/stage/probe.ts
function probeStage(points = []) {
	return createStage().probe(points);
}
export { probeStage };
