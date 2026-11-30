import { Switch as Switch$1, SwitchThumb } from "@ui-sdk/react/switch";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/switch.tsx
function Switch({ children, ...rest }) {
	const control = /* @__PURE__ */ jsx(Switch$1, {
		className: "k-switch",
		...rest,
		children: /* @__PURE__ */ jsx(SwitchThumb, { className: "k-switch-thumb" })
	});
	if (children === void 0) return control;
	return /* @__PURE__ */ jsxs("label", {
		className: "k-choice k-choice-end",
		children: [/* @__PURE__ */ jsx("span", {
			className: "k-choice-text",
			children
		}), control]
	});
}
export { Switch };
