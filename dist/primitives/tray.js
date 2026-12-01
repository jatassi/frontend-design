import { useId } from "react";
import { Chip } from "./chip.js";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/tray.tsx
function Tray({ title, lead, count, actions, footer, id, className, children }) {
	const titleId = useId();
	return /* @__PURE__ */ jsxs("section", {
		id,
		"aria-labelledby": titleId,
		className: cx("k-tray", className),
		"data-rx": "card",
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: "k-tray-head",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "k-tray-title",
					children: [lead, /* @__PURE__ */ jsx("b", {
						id: titleId,
						children: title
					})]
				}), count !== void 0 || actions ? /* @__PURE__ */ jsxs("span", {
					className: "k-tray-side",
					children: [count !== void 0 ? /* @__PURE__ */ jsx(Chip, {
						variant: "count",
						children: count
					}) : null, actions]
				}) : null]
			}),
			children !== void 0 ? /* @__PURE__ */ jsx("div", {
				className: "k-tray-body",
				children
			}) : null,
			footer ? /* @__PURE__ */ jsx("footer", {
				className: "k-tray-foot",
				children: footer
			}) : null
		]
	});
}
function TrayRow({ children, className, ...rest }) {
	return /* @__PURE__ */ jsx("div", {
		className: cx("k-row", className),
		"data-rx": "row",
		...rest,
		children
	});
}
export { Tray, TrayRow };
