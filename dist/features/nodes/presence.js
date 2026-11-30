import { useCallback, useState } from "react";
// src/features/nodes/presence.ts
function usePresence(items, keyOf) {
	const [held, setHeld] = useState({
		items,
		leaving: []
	});
	let current = held;
	if (held.items !== items) {
		const keys = new Set(items.map(keyOf));
		const departed = held.items.flatMap((item, at) => keys.has(keyOf(item)) ? [] : [{
			item,
			at
		}]);
		current = {
			items,
			leaving: [...held.leaving.filter((l) => !keys.has(keyOf(l.item)) && !departed.some((d) => keyOf(d.item) === keyOf(l.item))), ...departed]
		};
		setHeld(current);
	}
	const gone = useCallback((key) => setHeld((h) => ({
		...h,
		leaving: h.leaving.filter((l) => keyOf(l.item) !== key)
	})), [keyOf]);
	const out = current.items.map((item) => ({
		item,
		leaving: false
	}));
	for (const l of [...current.leaving].sort((a, b) => a.at - b.at)) out.splice(Math.min(l.at, out.length), 0, {
		item: l.item,
		leaving: true
	});
	return [out, gone];
}
export { usePresence };
