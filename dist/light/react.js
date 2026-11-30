import { useEffect, useRef } from "react";
import { cx } from "../primitives/cx.js";
import { attachLight } from "./controller.js";
import { jsx } from "react/jsx-runtime";
// src/light/react.tsx
var colourKey = (c) => c ? `${c.l} ${c.c} ${c.h}` : "";
function useLight(ref, { kind, active, colour, follow }) {
	const handle = useRef(null);
	const latest = useRef(colour);
	latest.current = colour;
	useEffect(() => {
		const host = ref.current;
		if (!host) return;
		const h = attachLight(host);
		handle.current = h;
		return () => {
			h.dispose();
			handle.current = null;
		};
	}, [ref]);
	const tone = colourKey(colour);
	useEffect(() => {
		handle.current?.set({
			kind,
			active,
			colour: latest.current,
			follow
		});
	}, [
		kind,
		active,
		tone,
		follow
	]);
}
function Light({ kind, active, colour, follow, className, children }) {
	const ref = useRef(null);
	useLight(ref, {
		kind,
		active,
		colour,
		follow
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: cx("k-light", className),
		"data-light": kind,
		children
	});
}
export { Light };
