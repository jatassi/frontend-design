import { Dialog as Dialog$1, DialogBackdrop, DialogClose, DialogContent as DialogContent$1, DialogDescription as DialogDescription$1, DialogTitle as DialogTitle$1, DialogTrigger } from "@ui-sdk/react/dialog";
import { pageBody } from "./body.js";
import { cx } from "./cx.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/primitives/dialog.tsx
function Dialog({ container = pageBody(), ...rest }) {
	return /* @__PURE__ */ jsx(Dialog$1, {
		container,
		...rest
	});
}
function DialogContent({ size = "md", className, ...rest }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(DialogBackdrop, { className: "k-backdrop" }), /* @__PURE__ */ jsx(DialogContent$1, {
		className: cx("k-dialog", className),
		"data-size": size,
		"data-role": "dialog",
		...rest
	})] });
}
function DialogTitle({ className, ...rest }) {
	return /* @__PURE__ */ jsx(DialogTitle$1, {
		className: cx("k-dialog-title", className),
		...rest
	});
}
function DialogDescription({ className, ...rest }) {
	return /* @__PURE__ */ jsx(DialogDescription$1, {
		className: cx("k-dialog-text", className),
		...rest
	});
}
function DialogBody({ children }) {
	return /* @__PURE__ */ jsx("div", {
		className: "k-dialog-body",
		children
	});
}
function DialogActions({ children }) {
	return /* @__PURE__ */ jsx("div", {
		className: "k-dialog-actions",
		children
	});
}
export { Dialog, DialogActions, DialogBody, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger };
