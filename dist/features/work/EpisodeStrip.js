import { useEffect, useRef } from "react";
import { rippleDelay } from "../../motion/timing.js";
import { cx } from "../../primitives/cx.js";
import { Tooltip } from "../../primitives/tooltip.js";
import { fold } from "./fold.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/features/work/EpisodeStrip.tsx
var live = (s) => s === "downloading" || s === "converting";
function head(seg, copy) {
	const first = seg.cells[0];
	const last = seg.cells[seg.cells.length - 1];
	if (!first || !last) return "";
	if (seg.cells.length > 1) return copy.range(first, last);
	return first.title ? `${first.code} · ${first.title}` : first.code;
}
function word(seg, copy) {
	const first = seg.cells[0];
	if (!first) return "";
	return seg.cells.length > 1 ? copy.count(seg.cells.length, first.word) : first.word;
}
function Bar({ seg, delay }) {
	const p = seg.cells.length === 1 ? seg.cells[0]?.progress : void 0;
	return /* @__PURE__ */ jsxs("span", {
		className: "wk-cell",
		"data-status": seg.status,
		"data-off": seg.monitored ? void 0 : "",
		style: delay > 0 ? { "--d": `${delay}ms` } : void 0,
		children: [live(seg.status) ? /* @__PURE__ */ jsx("span", {
			className: "wk-cell-fill",
			style: { "--p": p ?? 0 }
		}) : null, seg.status === "upgradable" ? /* @__PURE__ */ jsx("span", { className: "wk-cell-dot" }) : null]
	});
}
function useRipple(groups) {
	const seen = useRef(null);
	const delays = /* @__PURE__ */ new Map();
	const prev = seen.current;
	if (prev) {
		let rank = 0;
		for (const g of groups) for (const s of g) if (prev.has(s.key) && prev.get(s.key) !== s.status) delays.set(s.key, rippleDelay(rank++));
	}
	useEffect(() => {
		const next = /* @__PURE__ */ new Map();
		for (const g of groups) for (const s of g) next.set(s.key, s.status);
		seen.current = next;
	});
	return delays;
}
function EpisodeStrip({ groups, label, copy, className }) {
	const segs = groups.map((g) => fold(g));
	const delays = useRipple(segs);
	const span = (seg) => ({ flexGrow: seg.cells.length });
	return /* @__PURE__ */ jsx("div", {
		className: cx("wk-strip", className),
		role: "group",
		"aria-label": label,
		children: segs.map((g, i) => /* @__PURE__ */ jsx("span", {
			className: "wk-strip-group",
			style: { flexGrow: g.reduce((n, s) => n + s.cells.length, 0) },
			children: g.map((seg) => /* @__PURE__ */ jsx(Tooltip, {
				content: /* @__PURE__ */ jsxs("span", {
					className: "wk-tip",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "wk-tip-dot",
							"data-status": seg.status
						}),
						/* @__PURE__ */ jsx("b", { children: head(seg, copy) }),
						/* @__PURE__ */ jsx("span", { children: word(seg, copy) })
					]
				}),
				children: /* @__PURE__ */ jsx("span", {
					className: "wk-hit",
					style: span(seg),
					role: "img",
					"aria-label": `${head(seg, copy)}, ${word(seg, copy)}`,
					children: /* @__PURE__ */ jsx(Bar, {
						seg,
						delay: delays.get(seg.key) ?? 0
					})
				})
			}, seg.key))
		}, i))
	});
}
export { EpisodeStrip };
