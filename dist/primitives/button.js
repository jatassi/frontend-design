import { Button as Button$1 } from "@ui-sdk/react/button";
import { useCallback, useRef, useState } from "react";
import { Icon } from "../icons/Icon.js";
import { useMorph } from "../motion/morph.js";
import { cx } from "./cx.js";
import { Spinner } from "./spinner.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/button.tsx
var textKey = (node) => typeof node === "string" || typeof node === "number" ? String(node) : void 0;
function usePending(onClick) {
	const [pending, setPending] = useState(false);
	if (!onClick) return [false, void 0];
	const press = (event, details) => {
		const result = onClick(event, details);
		if (result instanceof Promise) {
			setPending(true);
			const done = () => setPending(false);
			result.then(done, done);
		}
		return result;
	};
	return [pending, press];
}
function useMergedRef(own, outer) {
	return useCallback((node) => {
		own.current = node;
		if (typeof outer === "function") outer(node);
		else if (outer) outer.current = node;
	}, [own, outer]);
}
function Button({ variant = "secondary", size = "md", icon, lead, pendingLabel, morphKey, className, children, onClick, ref: outer, ...rest }) {
	const ref = useRef(null);
	const setRef = useMergedRef(ref, outer);
	const [pending, press] = usePending(onClick);
	const showPending = pending && pendingLabel !== void 0;
	const label = showPending ? pendingLabel : children;
	const front = showPending ? /* @__PURE__ */ jsx(Spinner, {}) : lead ?? (icon ? /* @__PURE__ */ jsx(Icon, {
		name: icon,
		size: 14
	}) : null);
	useMorph(ref, `${variant}:${showPending ? "pending" : morphKey ?? textKey(children) ?? ""}`);
	return /* @__PURE__ */ jsx(Button$1, {
		ref: setRef,
		className: cx("k-btn", className),
		"data-variant": variant,
		"data-size": size,
		"data-press": "",
		"data-rx": "raised",
		...press ? { onClick: press } : {},
		...rest,
		children: /* @__PURE__ */ jsxs("span", {
			className: "k-btn-in",
			"data-morph-content": "",
			children: [front, label !== void 0 && label !== null ? /* @__PURE__ */ jsx("span", {
				className: "k-btn-label",
				children: label
			}) : null]
		})
	});
}
function IconButton({ icon, label, size = "md", className, ...rest }) {
	return /* @__PURE__ */ jsx(Button$1, {
		className: cx("k-icon-btn", className),
		"data-size": size,
		"data-press": "",
		"aria-label": label,
		...rest,
		children: /* @__PURE__ */ jsx(Icon, {
			name: icon,
			size: size === "sm" ? 14 : 16
		})
	});
}
export { Button, IconButton };
