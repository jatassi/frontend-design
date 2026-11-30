import { Field as Field$1, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input as Input$1, InputGroup } from "@ui-sdk/react/input";
import { Textarea as Textarea$1 } from "@ui-sdk/react/textarea";
import { Icon } from "../icons/Icon.js";
import { cx } from "./cx.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/field.tsx
function Field({ label, help, error, disabled, className, children }) {
	const invalid = error !== void 0 && error !== null && error !== false;
	return /* @__PURE__ */ jsxs(Field$1, {
		className: cx("k-field", className),
		invalid,
		disabled: disabled ?? false,
		children: [
			/* @__PURE__ */ jsx(FieldLabel, {
				className: "k-field-label",
				children: label
			}),
			children,
			invalid ? /* @__PURE__ */ jsx(FieldError, {
				className: "k-field-error",
				match: true,
				children: error
			}) : help ? /* @__PURE__ */ jsx(FieldDescription, {
				className: "k-field-help",
				children: help
			}) : null
		]
	});
}
function Input({ icon, end, className, ...rest }) {
	if (!icon && !end) return /* @__PURE__ */ jsx(Input$1, {
		className: cx("k-input", className),
		...rest
	});
	return /* @__PURE__ */ jsxs(InputGroup, {
		className: cx("k-input-group", className),
		"data-icon": icon ? "" : void 0,
		"data-end": end ? "" : void 0,
		children: [
			icon ? /* @__PURE__ */ jsx(Icon, {
				name: icon,
				size: 14,
				className: "k-input-icon"
			}) : null,
			/* @__PURE__ */ jsx(Input$1, {
				className: "k-input",
				...rest
			}),
			end ? /* @__PURE__ */ jsx("span", {
				className: "k-input-end",
				children: end
			}) : null
		]
	});
}
function Textarea({ className, ...rest }) {
	return /* @__PURE__ */ jsx(Textarea$1, {
		className: cx("k-input k-textarea", className),
		...rest
	});
}
export { Field, Input, Textarea };
