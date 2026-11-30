import { useLayoutEffect, useRef } from "react";
import { ease, ms, reducedMotion } from "../motion/timing.js";
import { cx } from "./cx.js";
import { StatusMark } from "./status-mark.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/step-trail.tsx
var markOf = {
	done: "ok",
	running: "run",
	failed: "bad",
	waiting: "wait"
};
function Mark({ status }) {
	const ref = useRef(null);
	const first = useRef(status);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el || first.current === status) return;
		first.current = status;
		el.animate(reducedMotion() ? [{ opacity: 0 }, { opacity: 1 }] : [{
			opacity: 0,
			scale: .6
		}, {
			opacity: 1,
			scale: 1
		}], {
			duration: ms.state,
			easing: ease
		});
	}, [status]);
	return /* @__PURE__ */ jsx("span", {
		ref,
		className: "k-step-mark",
		children: /* @__PURE__ */ jsx(StatusMark, { status: markOf[status] })
	});
}
function Detail({ open, children }) {
	const last = useRef(children);
	if (open) last.current = children;
	return /* @__PURE__ */ jsx("div", {
		className: "k-step-detail",
		"data-open": open ? "" : void 0,
		"aria-hidden": open ? void 0 : true,
		children: /* @__PURE__ */ jsx("div", {
			className: "k-step-detail-in",
			children: /* @__PURE__ */ jsx("div", {
				className: "k-step-detail-body",
				children: last.current
			})
		})
	});
}
function StepTrail({ steps, className }) {
	return /* @__PURE__ */ jsx("ol", {
		className: cx("k-steps", className),
		children: steps.map((s) => {
			const open = (s.status === "running" || s.status === "failed") && s.detail !== void 0;
			return /* @__PURE__ */ jsxs("li", {
				className: "k-step",
				"data-status": s.status,
				children: [/* @__PURE__ */ jsxs("div", {
					className: "k-step-row",
					children: [
						/* @__PURE__ */ jsx(Mark, { status: s.status }),
						/* @__PURE__ */ jsx("span", {
							className: "k-step-label",
							children: s.label
						}),
						s.meta !== void 0 ? /* @__PURE__ */ jsx("span", {
							className: "k-step-meta",
							children: s.meta
						}) : null
					]
				}), /* @__PURE__ */ jsx(Detail, {
					open,
					children: s.detail
				})]
			}, s.id);
		})
	});
}
export { StepTrail };
