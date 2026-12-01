import { renderElement } from "@ui-sdk/react/primitive";
import { Children } from "react";
import { Icon } from "../icons/Icon.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/shell/phone.tsx
function PhoneShell({ topBar, tabBar, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "k-m-shell",
		children: [
			topBar,
			/* @__PURE__ */ jsx("main", {
				className: "k-m-main",
				children
			}),
			tabBar
		]
	});
}
function PhoneTopBar({ title, compact, start, end }) {
	return /* @__PURE__ */ jsxs("header", {
		className: "k-m-bar",
		"data-compact": compact || void 0,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "k-m-bar-bg",
				"data-role": "m-topbar"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "k-m-edge k-m-edge-top",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "k-m-bar-start",
				children: start
			}),
			/* @__PURE__ */ jsx("div", {
				className: "k-m-bar-title",
				"aria-hidden": !compact || void 0,
				children: title
			}),
			/* @__PURE__ */ jsx("div", {
				className: "k-m-bar-end",
				children: end
			})
		]
	});
}
function PhoneBack({ label, render }) {
	return renderElement("a", {
		className: "k-m-back",
		"data-press": "",
		children: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Icon, {
			name: "chevron-left",
			size: 18
		}), /* @__PURE__ */ jsx("span", {
			className: "k-m-back-label",
			children: label
		})] })
	}, render);
}
function PhoneBarButton({ icon, label, type = "button", ...props }) {
	return /* @__PURE__ */ jsx("button", {
		...props,
		type,
		className: "k-m-action",
		"aria-label": label,
		"data-press": "",
		children: /* @__PURE__ */ jsx(Icon, {
			name: icon,
			size: 18
		})
	});
}
function TabBar({ label, current, hidden = false, children }) {
	const tabs = Children.count(children);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		className: "k-m-edge k-m-edge-bottom",
		"data-hidden": hidden || void 0,
		"aria-hidden": "true"
	}), /* @__PURE__ */ jsxs("nav", {
		className: "k-m-tabs",
		"aria-label": label,
		"data-role": "m-tabbar",
		"data-hidden": hidden || void 0,
		inert: hidden,
		style: { "--tabs": tabs },
		children: [current === void 0 ? null : /* @__PURE__ */ jsx("span", {
			className: "k-m-tab-pill",
			style: { "--tab-i": current },
			"aria-hidden": "true"
		}), /* @__PURE__ */ jsx("ul", {
			className: "k-m-tab-list",
			children
		})]
	})] });
}
function TabBarItem({ icon, label, current, badge, backdrop, render }) {
	const tab = renderElement("a", {
		className: "k-m-tab",
		"data-press": "",
		"aria-current": current ? "page" : void 0,
		children: /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx(Icon, {
				name: icon,
				size: 20
			}),
			/* @__PURE__ */ jsx("span", {
				className: "k-m-tab-label",
				children: label
			}),
			badge ? /* @__PURE__ */ jsx("span", {
				className: "k-m-tab-badge",
				children: badge
			}) : null
		] })
	}, render);
	return /* @__PURE__ */ jsxs("li", {
		className: "k-m-tab-item",
		children: [backdrop, tab]
	});
}
export { PhoneBack, PhoneBarButton, PhoneShell, PhoneTopBar, TabBar, TabBarItem };
