import { Checkbox as Checkbox$1, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/checkbox.tsx
var tick = "M3.5 8.5l3 3 6-7";
var dash = "M4 8h8";
function Checkbox({ children, className, size = "md", ...rest }) {
	const box = /* @__PURE__ */ jsx(Checkbox$1, {
		className: "k-check",
		"data-size": size,
		...rest,
		children: /* @__PURE__ */ jsx(CheckboxIndicator, {
			className: "k-check-mark",
			keepMounted: true,
			children: (state) => /* @__PURE__ */ jsx("svg", {
				width: size === "lg" ? 14 : 10,
				height: size === "lg" ? 14 : 10,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2.4",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: /* @__PURE__ */ jsx("path", { d: state.indeterminate ? dash : tick })
			})
		})
	});
	if (children === void 0) return box;
	return /* @__PURE__ */ jsxs("label", {
		className: cx("k-choice", className),
		children: [box, /* @__PURE__ */ jsx("span", {
			className: "k-choice-text",
			children
		})]
	});
}
export { Checkbox };
