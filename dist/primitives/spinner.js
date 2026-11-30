import { cx } from "./cx.js";
import { jsx } from "react/jsx-runtime";
// src/primitives/spinner.tsx
function Spinner({ size = 12, className }) {
	return /* @__PURE__ */ jsx("span", {
		className: cx("k-spinner", className),
		style: size === 12 ? void 0 : { "--s": `${size}px` },
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("span", { className: "k-sp-head" })
	});
}
export { Spinner };
