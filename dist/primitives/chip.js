import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/chip.tsx
function Chip({ status, dot, variant = "chip", children }) {
	return /* @__PURE__ */ jsxs("span", {
		className: "k-chip",
		"data-variant": variant,
		"data-status": status,
		"data-rx": "chip",
		children: [dot ? /* @__PURE__ */ jsx("span", {
			className: "k-chip-dot",
			"aria-hidden": "true"
		}) : null, children]
	});
}
function Kbd({ children }) {
	return /* @__PURE__ */ jsx("kbd", {
		className: "k-kbd",
		children
	});
}
export { Chip, Kbd };
