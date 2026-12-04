import { renderElement } from "@ui-sdk/react/primitive";
import { createContext, use } from "react";
import { Icon } from "../icons/Icon.js";
import { Tooltip } from "../primitives/tooltip.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/shell/desktop.tsx
var Collapsed = createContext(false);
function DesktopShell({ topBar, sidebar, collapsed = false, children }) {
	return /* @__PURE__ */ jsx(Collapsed, {
		value: collapsed,
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-shell",
			"data-collapsed": collapsed || void 0,
			children: [topBar, /* @__PURE__ */ jsxs("div", {
				className: "k-shell-body",
				children: [sidebar, children]
			})]
		})
	});
}
function TopBar({ brand, search, children }) {
	return /* @__PURE__ */ jsxs("header", {
		className: "k-topbar",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "k-topbar-brand",
				children: brand
			}),
			/* @__PURE__ */ jsx("span", { className: "k-topbar-spacer" }),
			search ? /* @__PURE__ */ jsx("div", {
				className: "k-topbar-find",
				children: search
			}) : null,
			children ? /* @__PURE__ */ jsx("div", {
				className: "k-topbar-end",
				children
			}) : null
		]
	});
}
function TopBarSearch({ label, shortcut, type = "button", ...props }) {
	return /* @__PURE__ */ jsxs("button", {
		...props,
		type,
		className: "k-topbar-search",
		"data-press": "",
		children: [
			/* @__PURE__ */ jsx(Icon, {
				name: "search",
				size: 13,
				className: "k-topbar-search-icon"
			}),
			/* @__PURE__ */ jsx("span", {
				className: "k-topbar-search-label",
				children: label
			}),
			shortcut
		]
	});
}
function Sidebar({ label, children, foot }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "k-side",
		children: [/* @__PURE__ */ jsx("nav", {
			className: "k-side-nav",
			"aria-label": label,
			children
		}), foot ? /* @__PURE__ */ jsx("div", {
			className: "k-side-foot",
			children: foot
		}) : null]
	});
}
function SidebarGroup({ children }) {
	return /* @__PURE__ */ jsx("ul", {
		className: "k-side-group",
		children
	});
}
function SidebarSeparator() {
	return /* @__PURE__ */ jsx("hr", { className: "k-side-sep" });
}
function NavFace({ icon, label, trailing, mark }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs("span", {
			className: "k-nav-icon",
			children: [/* @__PURE__ */ jsx(Icon, { name: icon }), mark ? /* @__PURE__ */ jsx("span", {
				className: "k-nav-mark",
				children: mark
			}) : null]
		}),
		/* @__PURE__ */ jsx("span", {
			className: "k-nav-label",
			children: label
		}),
		trailing ? /* @__PURE__ */ jsx("span", {
			className: "k-nav-trail",
			children: trailing
		}) : null
	] });
}
function SidebarItem({ icon, label, current, trailing, mark, tooltip, backdrop, nested, render, children }) {
	const collapsed = use(Collapsed);
	const anchor = renderElement("a", {
		className: "k-nav",
		"data-hover": "fill",
		"data-press": "",
		"data-nested": nested || void 0,
		"aria-current": current ? "page" : void 0,
		children: /* @__PURE__ */ jsx(NavFace, {
			icon,
			label,
			trailing,
			mark
		})
	}, render);
	return /* @__PURE__ */ jsxs("li", {
		className: "k-side-item",
		children: [
			backdrop,
			/* @__PURE__ */ jsx(Tooltip, {
				content: tooltip ?? label,
				side: "right",
				disabled: !collapsed,
				children: anchor
			}),
			children
		]
	});
}
function SidebarToggle({ label, onClick }) {
	const collapsed = use(Collapsed);
	return /* @__PURE__ */ jsx(Tooltip, {
		content: label,
		side: "right",
		disabled: !collapsed,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			className: "k-nav",
			"data-hover": "fill",
			"data-press": "",
			"aria-expanded": !collapsed,
			onClick,
			children: /* @__PURE__ */ jsx(NavFace, {
				icon: "sidebar",
				label
			})
		})
	});
}
function InsetPanel({ banner, aside, children, ...scroller }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "k-panel",
		"data-role": "panel",
		children: [banner, /* @__PURE__ */ jsxs("div", {
			className: "k-panel-body",
			children: [/* @__PURE__ */ jsx("div", {
				tabIndex: 0,
				...scroller,
				className: "k-panel-scroll",
				children: /* @__PURE__ */ jsx("main", {
					className: "k-panel-content",
					children
				})
			}), aside ? /* @__PURE__ */ jsx("div", {
				className: "k-panel-aside",
				children: aside
			}) : null]
		})]
	});
}
export { DesktopShell, InsetPanel, Sidebar, SidebarGroup, SidebarItem, SidebarSeparator, SidebarToggle, TopBar, TopBarSearch };
