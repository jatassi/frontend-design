import { Progress as Progress$1, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/react/progress";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/progress.tsx
function useShimmer(value, max, tone) {
	const running = value !== null && value < max && tone === "ink";
	const [ran, setRan] = useState(running);
	if (running && !ran) setRan(true);
	if (running) return "run";
	return ran && value !== null && value >= max ? "last" : "off";
}
function Head({ label, reading }) {
	if (label === void 0 && reading === void 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "k-bar-head",
		children: [label !== void 0 ? /* @__PURE__ */ jsx(ProgressLabel, {
			className: "k-bar-label",
			children: label
		}) : /* @__PURE__ */ jsx("span", {}), reading !== void 0 ? /* @__PURE__ */ jsx("span", {
			className: "k-bar-reading",
			children: reading
		}) : null]
	});
}
function Progress({ value, max = 100, label, reading, tone = "ink", glide = 1e3, "aria-label": aria }) {
	const shimmer = useShimmer(value, max, tone);
	const style = { "--glide": `${glide}ms` };
	return /* @__PURE__ */ jsxs(Progress$1, {
		className: "k-bar",
		value,
		max,
		"data-tone": tone,
		"aria-label": aria,
		style,
		children: [/* @__PURE__ */ jsx(Head, {
			label,
			reading
		}), /* @__PURE__ */ jsx(ProgressTrack, {
			className: "k-bar-track",
			children: /* @__PURE__ */ jsx(ProgressIndicator, {
				className: "k-bar-fill k-shimmer",
				"data-shimmer": shimmer
			})
		})]
	});
}
export { Progress };
