// src/stage/env.ts
var phoneQuery = "(max-width: 720px)";
var motionQuery = "(prefers-reduced-motion: reduce)";
var transparencyQuery = "(prefers-reduced-transparency: reduce)";
var stageMode = "css";
var overrides = {};
var current;
var listeners = /* @__PURE__ */ new Set();
var media = (q) => window.matchMedia(q);
function probe() {
	return {
		device: media("(max-width: 720px)").matches ? "phone" : "desktop",
		reduceMotion: media(motionQuery).matches,
		reduceTransparency: media(transparencyQuery).matches
	};
}
function compose(p) {
	return {
		mode: overrides.forceMode ?? stageMode,
		device: overrides.device ?? p.device,
		reduceMotion: overrides.reduceMotion ?? p.reduceMotion,
		reduceTransparency: overrides.reduceTransparency ?? p.reduceTransparency
	};
}
function same(a, b) {
	return a.mode === b.mode && a.device === b.device && a.reduceMotion === b.reduceMotion && a.reduceTransparency === b.reduceTransparency;
}
function refresh() {
	const next = compose(probe());
	if (current && same(current, next)) return;
	current = next;
	for (const fn of listeners) fn();
}
var watching = false;
function watch() {
	if (watching) return;
	watching = true;
	for (const q of [
		phoneQuery,
		motionQuery,
		transparencyQuery
	]) media(q).addEventListener("change", refresh);
}
function getEnv() {
	if (!current) {
		watch();
		current = compose(probe());
	}
	return current;
}
function subscribeEnv(fn) {
	watch();
	listeners.add(fn);
	return () => listeners.delete(fn);
}
function setEnvOverrides(next) {
	overrides = next;
	refresh();
}
function setStageMode(mode) {
	stageMode = mode;
	refresh();
}
export { getEnv, phoneQuery, setEnvOverrides, setStageMode, subscribeEnv };
