import { Tooltip } from "../../primitives/tooltip.js";
import { jsx } from "react/jsx-runtime";
// src/features/journey/StageTrack.tsx
var summary = (segments) => (segments.find((s) => s.state === "failed" || s.state === "current") ?? segments[segments.length - 1])?.tip ?? "";
function StageTrack({ segments }) {
	return /* @__PURE__ */ jsx("span", {
		className: "st",
		role: "group",
		"aria-label": summary(segments),
		children: segments.map((s) => /* @__PURE__ */ jsx(Tooltip, {
			content: s.tip,
			children: /* @__PURE__ */ jsx("span", {
				className: "st-seg",
				role: "img",
				"aria-label": s.tip,
				"data-state": s.state,
				"data-waiting": s.waiting || void 0,
				style: { "--p": s.state === "current" ? s.progress : s.state === "ahead" || s.state === "skip" ? 0 : 1 },
				children: /* @__PURE__ */ jsx("span", {
					className: "st-fill k-shimmer",
					"data-shimmer": s.state === "current" && !s.waiting ? "run" : "off"
				})
			})
		}, s.stop))
	});
}
export { StageTrack };
