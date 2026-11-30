import { useLayoutEffect, useRef, useState } from "react";
import { ms, reducedMotion, settleIn } from "../../motion/timing.js";
import { cx } from "../../primitives/cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/features/journey/Swap.tsx
function Swap({ swapKey, className, children }) {
	const now = useRef(null);
	const leaving = useRef(null);
	const last = useRef({
		key: swapKey,
		node: children
	});
	const [old, setOld] = useState(null);
	const [key, setKey] = useState(swapKey);
	if (swapKey !== key) {
		setOld({
			...last.current,
			n: (old?.n ?? 0) + 1
		});
		setKey(swapKey);
	}
	useLayoutEffect(() => {
		last.current = {
			key: swapKey,
			node: children
		};
	});
	useLayoutEffect(() => {
		const el = now.current;
		if (!el || old === null) return;
		const enter = settleIn(el);
		const gone = leaving.current;
		if (!gone) return () => enter.cancel();
		const exit = gone.animate(reducedMotion() ? [{ opacity: 1 }, { opacity: 0 }] : [{
			opacity: 1,
			filter: "blur(0px)"
		}, {
			opacity: 0,
			filter: "blur(2px)"
		}], {
			duration: ms.out,
			easing: "ease",
			fill: "forwards"
		});
		const n = old.n;
		exit.finished.then(() => setOld((o) => o?.n === n ? null : o), () => {});
		return () => {
			enter.cancel();
			exit.cancel();
		};
	}, [old]);
	return /* @__PURE__ */ jsxs("span", {
		className: cx("sw", className),
		children: [/* @__PURE__ */ jsx("span", {
			ref: now,
			children
		}, swapKey), old ? /* @__PURE__ */ jsx("span", {
			ref: leaving,
			className: "sw-old",
			"aria-hidden": "true",
			inert: true,
			children: old.node
		}, `old-${old.n}`) : null]
	});
}
export { Swap };
