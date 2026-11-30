import { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent as AlertDialogContent$1, AlertDialogDescription as AlertDialogDescription$1, AlertDialogTitle as AlertDialogTitle$1, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog";
import { cx } from "./cx.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/primitives/alert-dialog.tsx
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
