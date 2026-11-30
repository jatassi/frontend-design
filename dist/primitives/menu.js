import { Menu as Menu$1, MenuCheckboxItem as MenuCheckboxItem$1, MenuContent as MenuContent$1, MenuContextTrigger as MenuContextTrigger$1, MenuGroup, MenuGroupLabel as MenuGroupLabel$1, MenuItem as MenuItem$1, MenuItemIcon, MenuItemIndicator, MenuSeparator as MenuSeparator$1, MenuTrigger } from "@ui-sdk/react/menu";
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
function MenuItem({ icon, children, className, ...rest }) {
	return /* @__PURE__ */ jsxs(MenuItem$1, {
		className: cx("k-item", className),
		...rest,
		children: [icon ? /* @__PURE__ */ jsx(MenuItemIcon, {
			className: "k-item-icon",
			children: /* @__PURE__ */ jsx(Icon, {
				name: icon,
				size: 14
			})
		}) : null, /* @__PURE__ */ jsx("span", {
			className: "k-item-label",
			children
		})]
	});
}
function MenuCheckboxItem({ children, className, ...rest }) {
	return /* @__PURE__ */ jsxs(MenuCheckboxItem$1, {
		className: cx("k-item", className),
		...rest,
		children: [/* @__PURE__ */ jsx("span", {
			className: "k-item-label",
			children
		}), /* @__PURE__ */ jsx(MenuItemIndicator, {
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
