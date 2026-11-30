import { Tabs as Tabs$1, TabsIndicator, TabsList as TabsList$1, TabsPanel as TabsPanel$1, TabsTab } from "@ui-sdk/react/tabs";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/tabs.tsx
function Tabs({ className, ...rest }) {
	return /* @__PURE__ */ jsx(Tabs$1, {
		className: cx("k-tabs", className),
		...rest
	});
}
function TabsList({ className, children, ...rest }) {
	return /* @__PURE__ */ jsxs(TabsList$1, {
		className: cx("k-tabs-list", className),
		...rest,
		children: [children, /* @__PURE__ */ jsx(TabsIndicator, { className: "k-tabs-line" })]
	});
}
function Tab({ className, ...rest }) {
	return /* @__PURE__ */ jsx(TabsTab, {
		className: cx("k-tab", className),
		...rest
	});
}
function TabsPanel({ className, ...rest }) {
	return /* @__PURE__ */ jsx(TabsPanel$1, {
		className: cx("k-tabs-panel", className),
		...rest
	});
}
export { Tab, Tabs, TabsList, TabsPanel };
