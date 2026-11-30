import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/facts.tsx
function Facts({ items, className }) {
	return /* @__PURE__ */ jsx("dl", {
		className: cx("k-facts", className),
		children: items.map((f, i) => /* @__PURE__ */ jsxs("div", {
			className: "k-fact",
			children: [
				/* @__PURE__ */ jsx("dt", {
					className: "k-fact-label",
					children: f.label
				}),
				/* @__PURE__ */ jsx("dd", {
					className: "k-fact-value",
					children: f.value
				}),
				f.action !== void 0 ? /* @__PURE__ */ jsx("dd", {
					className: "k-fact-action",
					children: f.action
				}) : null
			]
		}, i))
	});
}
export { Facts };
