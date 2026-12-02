import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/term.tsx
var keyboardFocus = (event) => event.currentTarget.matches(":focus-visible");
/**
* A word that opens what it means. The word underlines with a dotted line
* and is one button, which opens the definition in a float on hover, on
* keyboard focus, on tap and on Enter, and carries it as its description.
*/
function Term({ definition, children, className }) {
	const [open, setOpen] = useState(false);
	return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: setOpen,
		openOnHover: true,
		closeDelay: 160,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, { render: /* @__PURE__ */ jsx("button", {
			type: "button",
			className: cx("k-term", className),
			"aria-description": definition,
			onFocus: (event) => keyboardFocus(event) ? setOpen(true) : void 0,
			onBlur: () => setOpen(false),
			children
		}) }), /* @__PURE__ */ jsx(PopoverContent, {
			initialFocus: "none",
			finalFocus: "none",
			collisionPadding: 12,
			className: "k-term-note",
			children: definition
		})]
	});
}
export { Term };
