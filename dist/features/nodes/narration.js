import { useLayoutEffect, useRef } from "react";
import { settleIn } from "../../motion/timing.js";
import { jsx } from "react/jsx-runtime";
// src/features/nodes/narration.tsx
var shapeOf = (text) => text.replace(/\d[\d.,:]*/g, "#");
function Line({ text, className, settle }) {
	const ref = useRef(null);
	const atMount = useRef(settle);
	useLayoutEffect(() => {
		if (atMount.current && ref.current) settleIn(ref.current);
	}, []);
	return /* @__PURE__ */ jsx("span", {
		ref,
		className,
		children: text
	});
}
function Narration({ text, className }) {
	const mounted = useRef(false);
	useLayoutEffect(() => {
		mounted.current = true;
	}, []);
	return /* @__PURE__ */ jsx(Line, {
		text,
		className,
		settle: mounted.current
	}, shapeOf(text));
}
export { Narration };
