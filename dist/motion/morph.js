import { useLayoutEffect, useRef } from "react";
import { ease, ms, reducedMotion, settleIn } from "./timing.js";
// src/motion/morph.ts
var sizeOf = (el) => ({
	w: el.offsetWidth,
	h: el.offsetHeight
});
function useMorph(ref, key) {
	const rest = useRef(null);
	const running = useRef(null);
	const seen = useRef(key);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		rest.current = sizeOf(el);
		const ro = new ResizeObserver(() => {
			if (!running.current) rest.current = sizeOf(el);
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, [ref]);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el || Object.is(seen.current, key)) return;
		seen.current = key;
		const from = running.current ? sizeOf(el) : rest.current;
		running.current?.cancel();
		running.current = null;
		const to = sizeOf(el);
		rest.current = to;
		const content = el.querySelector("[data-morph-content]");
		if (content) settleIn(content);
		if (!from || reducedMotion() || Math.abs(from.w - to.w) < .5 && Math.abs(from.h - to.h) < .5) {
			delete el.dataset.morphing;
			return;
		}
		el.dataset.morphing = "";
		const a = el.animate([{
			width: `${from.w}px`,
			height: `${from.h}px`
		}, {
			width: `${to.w}px`,
			height: `${to.h}px`
		}], {
			duration: ms.state,
			easing: ease
		});
		running.current = a;
		a.finished.then(() => {
			if (running.current !== a) return;
			running.current = null;
			delete el.dataset.morphing;
			rest.current = sizeOf(el);
		}, () => {});
	}, [ref, key]);
}
export { useMorph };
