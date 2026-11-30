import { neutralPalette } from "../palette/palette.js";
// src/ambient/ambient.ts
var neutralScene = {
	palette: neutralPalette,
	backdrop: null
};
var artOf = (source) => source?.kind === "artwork" && !source.failed ? source.id : null;
function createAmbient(deps) {
	const claims = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	let wanted = null;
	let applied = neutralScene;
	const show = (scene) => {
		applied = scene;
		deps.apply(scene);
		for (const fn of listeners) fn();
	};
	function winner() {
		let best;
		for (const c of claims.values()) if (!best || c.rank > best.rank) best = c;
		return best?.source;
	}
	function settle() {
		const next = artOf(winner());
		if (next === wanted) return;
		wanted = next;
		if (next === null) return show(neutralScene);
		const resolved = deps.resolve(next);
		if (!(resolved instanceof Promise)) return show({
			palette: resolved,
			backdrop: next
		});
		resolved.then((palette) => wanted === next && show({
			palette,
			backdrop: next
		}), () => wanted === next && show(neutralScene));
	}
	return {
		claim(id, rank, source) {
			claims.get(id)?.leaving?.();
			claims.set(id, {
				rank,
				source,
				leaving: null
			});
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
		}
	};
}
export { createAmbient };
