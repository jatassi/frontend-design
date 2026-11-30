import { useEffect, useState, useSyncExternalStore } from "react";
import { artworkPalette, peekPalette } from "../palette/sample.js";
import { createStage } from "../stage/stage.js";
import { createAmbient } from "./ambient.js";
// src/ambient/react.ts
var store = null;
function ambient() {
	store ??= createAmbient({
		resolve: (id) => peekPalette(id) ?? artworkPalette(id),
		apply: (scene) => createStage().setScene(scene),
		later(fn, ms) {
			const timer = setTimeout(fn, ms);
			return () => clearTimeout(timer);
		}
	});
	return store;
}
var ranks = 0;
var ids = 0;
var keyOf = (s) => s.kind === "neutral" ? "neutral" : `${s.id}${s.failed ? ":failed" : ""}`;
function useAmbient(source, opts) {
	const [slot] = useState(() => ({
		id: ++ids,
		rank: ++ranks
	}));
	const key = keyOf(source);
	const returnDelay = opts?.returnDelay ?? 0;
	useEffect(() => {
		ambient().claim(slot.id, slot.rank, source);
		return () => ambient().release(slot.id, returnDelay);
	}, [
		slot,
		key,
		returnDelay
	]);
}
var subscribe = (fn) => ambient().subscribe(fn);
var getScene = () => ambient().scene();
function useAmbientPalette() {
	return useSyncExternalStore(subscribe, getScene, getScene).palette;
}
export { ambient, useAmbient, useAmbientPalette };
