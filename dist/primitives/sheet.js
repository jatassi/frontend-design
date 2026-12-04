import { Drawer, DrawerBackdrop, DrawerClose as SheetClose, DrawerContent, DrawerDescription, DrawerHandle, DrawerTitle, DrawerTrigger as SheetTrigger } from "@ui-sdk/react/drawer";
import { useEnv } from "../stage/react.js";
import { pageBody } from "./body.js";
import { cx } from "./cx.js";
import "./room.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/primitives/sheet.tsx
var physics = {
	response: .32,
	dampingRatio: 1
};
var still = {
	response: .001,
	dampingRatio: 1
};
var phoneSnaps = [.55, 1];
function Sheet({ snapPoints, defaultSnapPoint, container = pageBody(), ...rest }) {
	const { device, reduceMotion } = useEnv();
	const phone = device === "phone";
	return /* @__PURE__ */ jsx(Drawer, {
		side: phone ? "bottom" : "right",
		physics: reduceMotion ? still : physics,
		themeColor: true,
		container,
		...phone ? {
			snapPoints: snapPoints ?? [...phoneSnaps],
			defaultSnapPoint: defaultSnapPoint ?? phoneSnaps[0]
		} : {},
		...rest
	});
}
function SheetContent({ title, handleLabel, description, actions, foot, className, children, ...rest }) {
	const { device } = useEnv();
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(DrawerBackdrop, { className: "k-sheet-backdrop" }), /* @__PURE__ */ jsxs(DrawerContent, {
		className: cx("k-sheet", className),
		"data-role": "sheet",
		"data-rx": "card",
		...rest,
		children: [
			device === "phone" ? /* @__PURE__ */ jsx(DrawerHandle, {
				className: "k-sheet-handle",
				"aria-label": handleLabel
			}) : null,
			/* @__PURE__ */ jsxs("header", {
				className: "k-sheet-head",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(DrawerTitle, {
					className: "k-dialog-title",
					children: title
				}), description ? /* @__PURE__ */ jsx(DrawerDescription, {
					className: "k-dialog-text",
					children: description
				}) : null] }), actions]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "k-sheet-body",
				"data-foot": foot ? "" : void 0,
				children
			}),
			foot ? /* @__PURE__ */ jsx("div", {
				className: "k-sheet-foot",
				children: foot
			}) : null
		]
	})] });
}
export { Sheet, SheetClose, SheetContent, SheetTrigger };
