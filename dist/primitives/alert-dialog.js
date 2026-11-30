import { AlertDialog as AlertDialog$1, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent as AlertDialogContent$1, AlertDialogDescription as AlertDialogDescription$1, AlertDialogTitle as AlertDialogTitle$1, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog";
import { pageBody } from "./body.js";
import { cx } from "./cx.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/primitives/alert-dialog.tsx
function AlertDialog({ container = pageBody(), ...rest }) {
	return /* @__PURE__ */ jsx(AlertDialog$1, {
		container,
		...rest
	});
}
function AlertDialogContent({ className, ...rest }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(AlertDialogBackdrop, { className: "k-backdrop" }), /* @__PURE__ */ jsx(AlertDialogContent$1, {
		className: cx("k-dialog", className),
		"data-role": "dialog",
		...rest
	})] });
}
function AlertDialogTitle({ className, ...rest }) {
	return /* @__PURE__ */ jsx(AlertDialogTitle$1, {
		className: cx("k-dialog-title", className),
		...rest
	});
}
function AlertDialogDescription({ className, ...rest }) {
	return /* @__PURE__ */ jsx(AlertDialogDescription$1, {
		className: cx("k-dialog-text", className),
		...rest
	});
}
export { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger };
