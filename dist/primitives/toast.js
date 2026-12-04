import { Toast, ToastAction, ToastClose, ToastDescription, ToastRegion, ToastTitle, createToaster } from "@ui-sdk/react/toast";
import { Icon } from "../icons/Icon.js";
import { useEnv } from "../stage/react.js";
import { Spinner } from "./spinner.js";
import { StatusMark } from "./status-mark.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/toast.tsx
var types = {
	ok: "success",
	bad: "error",
	run: "loading",
	info: "info"
};
var toaster = createToaster();
function show({ title, description, status, icon, action, duration, id }) {
	return toaster({
		...id === void 0 ? {} : { id },
		...description === void 0 ? {} : { description },
		...action === void 0 ? {} : { action },
		title,
		type: status ? types[status] : "default",
		data: { icon },
		duration: duration ?? (status === "run" ? 1e400 : 6e3)
	});
}
var toast = Object.assign(show, { dismiss(id) {
	toaster.dismiss(id);
} });
function Lead({ type, icon }) {
	if (type === "success") return /* @__PURE__ */ jsx(StatusMark, { status: "ok" });
	if (type === "error") return /* @__PURE__ */ jsx(StatusMark, { status: "bad" });
	if (type === "loading") return /* @__PURE__ */ jsx(Spinner, { className: "k-toast-spin" });
	return /* @__PURE__ */ jsx(Icon, {
		name: icon ?? (type === "info" ? "info" : "check"),
		size: 16
	});
}
function KitToast({ type, icon, dismissLabel }) {
	return /* @__PURE__ */ jsxs(Toast, {
		"data-role": "toast",
		render: (props, state) => /* @__PURE__ */ jsx("li", {
			...props,
			className: "k-toast",
			"data-deep": state.index >= 3 ? "" : void 0,
			inert: state.leaving || !state.expanded && state.index > 0 || void 0
		}),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "k-toast-lead",
				"data-tile": type === "success" || type === "error" ? void 0 : "",
				children: /* @__PURE__ */ jsx(Lead, {
					type,
					icon
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "k-toast-text",
				children: [/* @__PURE__ */ jsx(ToastTitle, { className: "k-toast-title" }), /* @__PURE__ */ jsx(ToastDescription, { className: "k-toast-desc" })]
			}),
			/* @__PURE__ */ jsx(ToastAction, {
				className: "k-btn",
				"data-variant": "secondary",
				"data-size": "sm"
			}),
			/* @__PURE__ */ jsx(ToastClose, {
				className: "k-icon-btn",
				"data-size": "sm",
				"aria-label": dismissLabel,
				children: /* @__PURE__ */ jsx(Icon, {
					name: "close",
					size: 12
				})
			})
		]
	});
}
function Toasts({ label, dismissLabel, clear = 0 }) {
	const side = useEnv().device === "phone" ? "top" : "bottom";
	const style = { "--toasts-clear": `${side === "bottom" ? clear : 0}px` };
	return /* @__PURE__ */ jsx(ToastRegion, {
		toaster,
		side,
		align: "end",
		maxVisible: 4,
		className: "k-toasts",
		style,
		"aria-label": label,
		children: (t) => /* @__PURE__ */ jsx(KitToast, {
			type: t.type,
			icon: t.data.icon,
			dismissLabel
		})
	});
}
export { Toasts, toast };
