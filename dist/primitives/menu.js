import { Menu as Menu$1, MenuCheckboxItem as MenuCheckboxItem$1, MenuContent as MenuContent$1, MenuContextTrigger as MenuContextTrigger$1, MenuGroup, MenuGroupLabel as MenuGroupLabel$1, MenuItem as MenuItem$1, MenuItemIcon, MenuItemIndicator, MenuSeparator as MenuSeparator$1, MenuTrigger } from "@ui-sdk/react/menu";
import { useId } from "react";
import { Icon } from "../icons/Icon.js";
import { pageBody } from "./body.js";
import { cx } from "./cx.js";
import "./room.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/menu.tsx
function Menu({ presentation = "auto", container = pageBody(), ...rest }) {
	return /* @__PURE__ */ jsx(Menu$1, {
		presentation,
		container,
		...rest
	});
}
function MenuContextTrigger({ className, ...rest }) {
	return /* @__PURE__ */ jsx(MenuContextTrigger$1, {
		className: cx("k-context", className),
		...rest
	});
}
function MenuContent({ className, sideOffset = 6, ...rest }) {
	return /* @__PURE__ */ jsx(MenuContent$1, {
		className: cx("k-float k-list", className),
		sideOffset,
		"data-role": "float",
		"data-rx": "card",
		...rest
	});
}
function useItemText(children, description) {
	const id = useId();
	if (!description) return {
		text: /* @__PURE__ */ jsx("span", {
			className: "k-item-label",
			children
		}),
		aria: {}
	};
	return {
		text: /* @__PURE__ */ jsxs("span", {
			className: "k-item-text",
			children: [/* @__PURE__ */ jsx("span", {
				id: `${id}-label`,
				className: "k-item-label",
				children
			}), /* @__PURE__ */ jsx("span", {
				id: `${id}-desc`,
				className: "k-item-desc",
				children: description
			})]
		}),
		aria: {
			"aria-labelledby": `${id}-label`,
			"aria-describedby": `${id}-desc`
		}
	};
}
function MenuItem({ icon, children, description, className, ...rest }) {
	const { text, aria } = useItemText(children, description);
	return /* @__PURE__ */ jsxs(MenuItem$1, {
		className: cx("k-item", className),
		...aria,
		...rest,
		children: [icon ? /* @__PURE__ */ jsx(MenuItemIcon, {
			className: "k-item-icon",
			children: /* @__PURE__ */ jsx(Icon, {
				name: icon,
				size: 14
			})
		}) : null, text]
	});
}
function MenuCheckboxItem({ children, description, className, ...rest }) {
	const { text, aria } = useItemText(children, description);
	return /* @__PURE__ */ jsxs(MenuCheckboxItem$1, {
		className: cx("k-item", className),
		...aria,
		...rest,
		children: [text, /* @__PURE__ */ jsx(MenuItemIndicator, {
			className: "k-item-check",
			children: /* @__PURE__ */ jsx(Icon, {
				name: "check",
				size: 14
			})
		})]
	});
}
function MenuSeparator() {
	return /* @__PURE__ */ jsx(MenuSeparator$1, { className: "k-sep" });
}
function MenuGroupLabel({ children }) {
	return /* @__PURE__ */ jsx(MenuGroupLabel$1, {
		className: "k-group-label",
		children
	});
}
export { Menu, MenuCheckboxItem, MenuContent, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger };
