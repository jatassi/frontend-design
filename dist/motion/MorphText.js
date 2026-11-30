import { useRef, useState } from "react";
import { useMorph } from "./morph.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/motion/MorphText.tsx
function MorphText({ children: text, className }) {
	const ref = useRef(null);
	const [shown, setShown] = useState(text);
	const [old, setOld] = useState(null);
	if (text !== shown) {
		setOld({
			text: shown,
			n: (old?.n ?? 0) + 1
		});
		setShown(text);
	}
	useMorph(ref, shown);
	return /* @__PURE__ */ jsxs("span", {
		ref,
		className: className ? `k-morph-text ${className}` : "k-morph-text",
		children: [/* @__PURE__ */ jsx("span", {
			"data-morph-content": true,
			children: shown
		}), old ? /* @__PURE__ */ jsx("span", {
			className: "k-morph-text-old",
			"aria-hidden": "true",
			onAnimationEnd: () => setOld(null),
			children: old.text
		}, old.n) : null]
	});
}
export { MorphText };
