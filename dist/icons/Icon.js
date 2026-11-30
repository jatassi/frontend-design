import { iconPaths } from "./paths.js";
import { jsx } from "react/jsx-runtime";
// src/icons/Icon.tsx
function Icon({ name, size = 16, label, className }) {
	return /* @__PURE__ */ jsx("svg", {
		className: className ? `kit-icon ${className}` : "kit-icon",
		width: size,
		height: size,
		viewBox: "0 0 16 16",
		fill: "none",
		stroke: "currentColor",
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true,
		focusable: "false",
		children: /* @__PURE__ */ jsx("path", { d: iconPaths[name] })
	});
}
export { Icon };
