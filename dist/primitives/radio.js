import { Radio as Radio$1, RadioGroup as RadioGroup$1, RadioIndicator } from "@ui-sdk/react/radio";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/radio.tsx
function RadioGroup({ className, ...rest }) {
	return /* @__PURE__ */ jsx(RadioGroup$1, {
		className: cx("k-radio-group", className),
		...rest
	});
}
function Radio({ children, ...rest }) {
	return /* @__PURE__ */ jsxs("label", {
		className: "k-choice",
		children: [/* @__PURE__ */ jsx(Radio$1, {
			className: "k-radio",
			...rest,
			children: /* @__PURE__ */ jsx(RadioIndicator, {
				className: "k-radio-dot",
				keepMounted: true
			})
		}), children !== void 0 ? /* @__PURE__ */ jsx("span", {
			className: "k-choice-text",
			children
		}) : null]
	});
}
export { Radio, RadioGroup };
