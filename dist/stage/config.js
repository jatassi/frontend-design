import { setEnvOverrides } from "./env.js";
// src/stage/config.ts
var config = { theme: "dark" };
var listeners = /* @__PURE__ */ new Set();
var getStageConfig = () => config;
function subscribeStageConfig(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}
function configureStage(next) {
	config = next;
	setEnvOverrides(next.overrides ?? {});
	for (const fn of listeners) fn();
}
export { configureStage, getStageConfig, subscribeStageConfig };
