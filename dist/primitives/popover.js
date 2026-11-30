import { Popover as Popover$1, PopoverClose, PopoverContent as PopoverContent$1, PopoverDescription as PopoverDescription$1, PopoverTitle as PopoverTitle$1, PopoverTrigger } from "@ui-sdk/react/popover";
import { pageBody } from "./body.js";
import { cx } from "./cx.js";
import "./room.js";
import { jsx } from "react/jsx-runtime";
// src/primitives/popover.tsx
function Popover({ container = pageBody(), ...rest }) {
	return /* @__PURE__ */ jsx(Popover$1, {
		container,
		...rest
	});
}
function PopoverContent({ className, sideOffset = 6, ...rest }) {
	return /* @__PURE__ */ jsx(PopoverContent$1, {
		className: cx("k-float k-pop", className),
		sideOffset,
		"data-role": "float",
		"data-rx": "card",
		...rest
	});
}
function PopoverTitle({ className, ...rest }) {
	return /* @__PURE__ */ jsx(PopoverTitle$1, {
		className: cx("k-pop-title", className),
		...rest
	});
}
function PopoverDescription({ className, ...rest }) {
	return /* @__PURE__ */ jsx(PopoverDescription$1, {
		className: cx("k-pop-text", className),
		...rest
	});
}
export { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger };
