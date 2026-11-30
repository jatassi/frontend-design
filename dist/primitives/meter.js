import { Meter as Meter$1, MeterIndicator, MeterLabel, MeterTrack } from "@ui-sdk/react/meter";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/meter.tsx
function Meter({ value, max, label, reading, warnAt = .85, tone }) {
	const warn = max > 0 && value / max >= warnAt;
	return /* @__PURE__ */ jsxs(Meter$1, {
		className: "k-bar",
		value,
		max,
		"data-tone": tone ?? (warn ? "warn" : "ink"),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "k-bar-head",
			children: [/* @__PURE__ */ jsx(MeterLabel, {
				className: "k-bar-label",
				children: label
			}), reading !== void 0 ? /* @__PURE__ */ jsx("span", {
				className: "k-bar-reading",
				children: reading
			}) : null]
		}), /* @__PURE__ */ jsx(MeterTrack, {
			className: "k-bar-track",
			children: /* @__PURE__ */ jsx(MeterIndicator, { className: "k-bar-fill" })
		})]
	});
}
export { Meter };
