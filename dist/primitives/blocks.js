import { Icon } from "../icons/Icon.js";
import { Chip } from "./chip.js";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/blocks.tsx
function Stats({ items }) {
	return /* @__PURE__ */ jsx("dl", {
		className: "k-stats",
		style: { "--n": items.length },
		children: items.map((s) => /* @__PURE__ */ jsxs("div", {
			className: "k-stat",
			children: [
				/* @__PURE__ */ jsx("dt", {
					className: "k-stat-label",
					children: s.label
				}),
				/* @__PURE__ */ jsx("dd", {
					className: "k-stat-value",
					children: s.value
				}),
				s.fact ? /* @__PURE__ */ jsx("dd", {
					className: "k-stat-fact",
					children: s.fact
				}) : null
			]
		}, s.label))
	});
}
function EmptyState({ icon, title, children, action }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "k-empty",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "k-empty-icon",
				children: /* @__PURE__ */ jsx(Icon, { name: icon })
			}),
			/* @__PURE__ */ jsx("b", { children: title }),
			children ? /* @__PURE__ */ jsx("p", { children }) : null,
			action
		]
	});
}
function StandaloneCard({ title, count, className, children }) {
	return /* @__PURE__ */ jsxs("section", {
		className: cx("k-card", className),
		"data-rx": "card",
		children: [/* @__PURE__ */ jsxs("header", {
			className: "k-card-head",
			children: [/* @__PURE__ */ jsx("b", { children: title }), count !== void 0 ? /* @__PURE__ */ jsx(Chip, {
				variant: "count",
				children: count
			}) : null]
		}), /* @__PURE__ */ jsx("div", {
			className: "k-card-inner",
			children
		})]
	});
}
var numbers = new Intl.NumberFormat("en-US");
function LiveNumber({ value, format }) {
	return /* @__PURE__ */ jsx("span", { children: format ? format(value) : numbers.format(value) });
}
export { EmptyState, LiveNumber, StandaloneCard, Stats };
