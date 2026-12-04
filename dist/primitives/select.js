import { Select as Select$1, SelectContent, SelectGroup, SelectGroupLabel, SelectItem, SelectItemIcon, SelectItemIndicator, SelectItemText, SelectList, SelectTrigger, SelectValue, SelectValueIcon } from "@ui-sdk/react/select";
import { useId } from "react";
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
	const runs = runsOf(options);
	const items = runs.flatMap((run) => {
		const listed = run.options.map((o) => ({
			value: o.value,
			label: o.label,
			disabled: o.disabled ?? false
		}));
		return run.group === void 0 ? listed : [{
			type: "group",
			label: run.group,
			items: listed
		}];
	});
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
			children: /* @__PURE__ */ jsx(SelectList, { children: runs.map((run) => run.group === void 0 ? run.options.map((o) => /* @__PURE__ */ jsx(Item, { option: o }, o.value)) : /* @__PURE__ */ jsxs(SelectGroup, { children: [/* @__PURE__ */ jsx(SelectGroupLabel, {
				className: "k-group-label",
				children: run.group
			}), run.options.map((o) => /* @__PURE__ */ jsx(Item, { option: o }, o.value))] }, run.group)) })
		})]
	});
}
function runsOf(options) {
	const runs = [];
	for (const o of options) {
		const last = runs.at(-1);
		if (last !== void 0 && last.group === o.group) last.options.push(o);
		else runs.push({
			group: o.group,
			options: [o]
		});
	}
	return runs;
}
function Item({ option: o }) {
	const id = useId();
	const described = o.description !== void 0;
	return /* @__PURE__ */ jsxs(SelectItem, {
		value: o.value,
		label: o.label,
		disabled: o.disabled ?? false,
		className: "k-item",
		...described ? {
			"aria-labelledby": `${id}-label`,
			"aria-describedby": `${id}-desc`
		} : {},
		children: [
			o.leading !== void 0 ? /* @__PURE__ */ jsx(SelectItemIcon, {
				className: "k-item-icon",
				children: o.leading
			}) : null,
			described ? /* @__PURE__ */ jsxs("span", {
				className: "k-item-text",
				children: [/* @__PURE__ */ jsx(SelectItemText, {
					id: `${id}-label`,
					className: "k-item-label"
				}), /* @__PURE__ */ jsx("span", {
					id: `${id}-desc`,
					className: "k-item-desc",
					children: o.description
				})]
			}) : /* @__PURE__ */ jsx(SelectItemText, { className: "k-item-label" }),
			/* @__PURE__ */ jsx(SelectItemIndicator, {
				className: "k-item-check",
				children: /* @__PURE__ */ jsx(Icon, {
					name: "check",
					size: 14
				})
			})
		]
	});
}
export { Select };
