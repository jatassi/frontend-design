import { ScrollArea as ScrollArea$1, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "@ui-sdk/react/scroll-area";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/scroll-area.tsx
function ScrollArea({ maxHeight, className, "aria-label": label, children }) {
	const style = maxHeight !== void 0 ? { "--k-scroll-max": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight } : void 0;
	return /* @__PURE__ */ jsxs(ScrollArea$1, {
		className: cx("k-scroll", className),
		style,
		children: [/* @__PURE__ */ jsx(ScrollAreaViewport, {
			className: "k-scroll-view",
			"aria-label": label,
			children: /* @__PURE__ */ jsx(ScrollAreaContent, { children })
		}), /* @__PURE__ */ jsx(ScrollAreaScrollbar, {
			className: "k-scroll-bar",
			orientation: "vertical",
			children: /* @__PURE__ */ jsx(ScrollAreaThumb, { className: "k-scroll-thumb" })
		})]
	});
}
export { ScrollArea };
