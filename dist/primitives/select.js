import { Select as Select$1, SelectContent, SelectItem, SelectItemIcon, SelectItemIndicator, SelectItemText, SelectList, SelectTrigger, SelectValue, SelectValueIcon } from "@ui-sdk/react/select";
import { Icon } from "../icons/Icon.js";
import { pageBody } from "./body.js";
import "./room.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/select.tsx
function Select({ options, value, defaultValue, onValueChange, placeholder, label, container = pageBody(), ...rest }) {
	const pick = (next) => {
		const hit = options.find((o) => o.value === next);
		if (hit) onValueChange?.(hit.value);
	};
	const items = options.map((o) => ({
		value: o.value,
		label: o.label,
		disabled: o.disabled ?? false
	}));
	return /* @__PURE__ */ jsxs(Select$1, {
		items,
		...value === void 0 ? {} : { value },
		...defaultValue === void 0 ? {} : { defaultValue },
		onValueChange: pick,
		presentation: "auto",
		container,
		...rest,
		children: [/* @__PURE__ */ jsxs(SelectTrigger, {
			className: "k-select",
			"aria-label": label,
			children: [
				options.some((o) => o.leading !== void 0) ? /* @__PURE__ */ jsx(SelectValueIcon, { className: "k-select-lead" }) : null,
				/* @__PURE__ */ jsx(SelectValue, {
					className: "k-select-value",
					...placeholder === void 0 ? {} : { placeholder }
				}),
				/* @__PURE__ */ jsx(Icon, {
					name: "chevron-updown",
					size: 14,
					className: "k-select-chevron"
				})
			]
		}), /* @__PURE__ */ jsx(SelectContent, {
			className: "k-float k-list k-select-list",
			sideOffset: 6,
			"data-role": "float",
			children: /* @__PURE__ */ jsx(SelectList, { children: options.map((o) => /* @__PURE__ */ jsxs(SelectItem, {
				value: o.value,
				label: o.label,
				disabled: o.disabled ?? false,
				className: "k-item",
				children: [
					o.leading !== void 0 ? /* @__PURE__ */ jsx(SelectItemIcon, {
						className: "k-item-icon",
						children: o.leading
					}) : null,
					/* @__PURE__ */ jsx(SelectItemText, { className: "k-item-label" }),
					/* @__PURE__ */ jsx(SelectItemIndicator, {
						className: "k-item-check",
						children: /* @__PURE__ */ jsx(Icon, {
							name: "check",
							size: 14
						})
					})
				]
			}, o.value)) })
		})]
	});
}
export { Select };
