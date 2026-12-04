import { renderElement } from "@ui-sdk/react/primitive";
import { Artwork } from "../../artwork/Artwork.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/features/work/Poster.tsx
var percent = (p) => `${Math.floor(p * 100)}%`;
function Fold({ shown, children }) {
	return /* @__PURE__ */ jsx("span", {
		className: "wk-fold",
		"data-shown": shown,
		children: /* @__PURE__ */ jsx("span", { children })
	});
}
function Mark({ view }) {
	const value = view.progress ?? view.met;
	const failed = view.tone === "failed";
	const empty = !failed && view.progress === null && view.met === 0;
	const rest = failed ? view.line : view.progress !== null ? percent(view.progress) : null;
	const more = failed ? null : view.line;
	return /* @__PURE__ */ jsxs("span", {
		className: "wk-mark",
		"data-empty": empty || void 0,
		"aria-hidden": "true",
		children: [
			failed ? /* @__PURE__ */ jsx("span", { className: "wk-mark-dot" }) : /* @__PURE__ */ jsxs("svg", {
				className: "wk-mark-pie",
				viewBox: "0 0 12 12",
				children: [/* @__PURE__ */ jsx("circle", {
					cx: "6",
					cy: "6",
					r: "6"
				}), /* @__PURE__ */ jsx("circle", {
					cx: "6",
					cy: "6",
					r: "3",
					pathLength: "100",
					style: { strokeDashoffset: 100 - value * 100 }
				})]
			}),
			rest ? /* @__PURE__ */ jsx(Fold, {
				shown: more ? "rest" : "both",
				children: rest
			}) : null,
			more ? /* @__PURE__ */ jsx(Fold, {
				shown: "more",
				children: more
			}) : null
		]
	});
}
function Poster({ view, href, onOpen, markEdge = "top", render }) {
	const open = (e) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
		onOpen?.();
	};
	return renderElement("a", {
		className: "wk-poster",
		href,
		onClick: open,
		"data-press": "",
		"data-tone": view.tone,
		"data-mark": markEdge,
		"aria-label": view.label,
		children: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("span", {
			className: "wk-poster-art",
			children: [/* @__PURE__ */ jsx(Artwork, {
				id: view.art,
				title: view.title,
				kind: "poster"
			}), /* @__PURE__ */ jsx(Mark, { view })]
		}), /* @__PURE__ */ jsx("span", {
			className: "wk-poster-title",
			"aria-hidden": "true",
			children: view.title
		})] })
	}, render);
}
export { Poster };
