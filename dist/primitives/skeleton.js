import { Skeleton as Skeleton$1, SkulletProvider } from "skullet/react";
import { ms, reducedMotion, rippleDelay } from "../motion/timing.js";
import { jsx } from "react/jsx-runtime";
// src/primitives/skeleton.tsx
var showAfter = 150;
var byRow = ({ unit, reveal }) => unit ? rippleDelay(Math.round((unit.top - reveal.top) / unit.height)) : 0;
var reveal = {
	hold: showAfter,
	duration: ms.state,
	order: byRow,
	choose: (c) => {
		if (c.input || c.waited < showAfter) return { duration: 0 };
		if (reducedMotion()) return {
			order: "together",
			duration: ms.label
		};
		return {};
	}
};
function Skeleton(props) {
	return /* @__PURE__ */ jsx(SkulletProvider, {
		reveal,
		children: /* @__PURE__ */ jsx(Skeleton$1, { ...props })
	});
}
export { Skeleton };
