import { Icon } from "../icons/Icon.js";
import { Spinner } from "./spinner.js";
import { jsx } from "react/jsx-runtime";
// src/primitives/status-mark.tsx
var glyph = {
	ok: "check",
	bad: "close",
	warn: "exclamation",
	info: "info-letter"
};
function StatusMark({ status, shape = "mark", size = 18, label }) {
	const a11y = label ? {
		role: "img",
		"aria-label": label
	} : { "aria-hidden": true };
	if (shape === "dot") return /* @__PURE__ */ jsx("span", {
		className: "k-dot",
		"data-status": status,
		...a11y
	});
	const name = glyph[status];
	return /* @__PURE__ */ jsx("span", {
		className: "k-mark",
		"data-status": status,
		style: {
			width: size,
			height: size
		},
		...a11y,
		children: name ? /* @__PURE__ */ jsx(Icon, {
			name,
			size: Math.round(size * .62)
		}) : status === "run" ? /* @__PURE__ */ jsx(Spinner, {}) : null
	});
}
export { StatusMark };
