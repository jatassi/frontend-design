import { Collapsible, CollapsiblePanel as CollapsiblePanel$1, CollapsibleTrigger as CollapsibleTrigger$1 } from "@ui-sdk/react/collapsible";
import { Icon } from "../icons/Icon.js";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/collapsible.tsx
function CollapsibleTrigger({ className, children, ...rest }) {
	return /* @__PURE__ */ jsxs(CollapsibleTrigger$1, {
		className: cx("k-collapse-trigger", className),
		...rest,
		children: [/* @__PURE__ */ jsx("span", {
			className: "k-collapse-label",
			children
		}), /* @__PURE__ */ jsx(Icon, {
			name: "chevron-down",
			size: 14,
			className: "k-collapse-chevron"
		})]
	});
}
function CollapsiblePanel({ className, ...rest }) {
	return /* @__PURE__ */ jsx(CollapsiblePanel$1, {
		className: cx("k-collapse-panel", className),
		...rest
	});
}
export { Collapsible, CollapsiblePanel, CollapsibleTrigger };
