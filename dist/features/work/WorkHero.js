import { useState } from "react";
import { Artwork } from "../../artwork/Artwork.js";
import { Chip } from "../../primitives/chip.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/features/work/WorkHero.tsx
function Title({ level, title, image }) {
	const [broken, setBroken] = useState(null);
	const shown = image !== void 0 && image !== broken ? /* @__PURE__ */ jsx("img", {
		className: "wk-hero-logo",
		src: image,
		alt: title,
		onError: () => setBroken(image)
	}) : title;
	if (level === null) return /* @__PURE__ */ jsx("p", {
		className: "wk-hero-title",
		"aria-hidden": "true",
		children: shown
	});
	return /* @__PURE__ */ jsx(level === 1 ? "h1" : "h2", {
		className: "wk-hero-title",
		children: shown
	});
}
function WorkHero({ view, actions, titleLevel = 2, chipsLabel, titleImage }) {
	return /* @__PURE__ */ jsxs("header", {
		className: "wk-hero",
		children: [/* @__PURE__ */ jsx("div", {
			className: "wk-hero-poster",
			children: /* @__PURE__ */ jsx(Artwork, {
				id: view.art,
				title: view.title,
				kind: "poster"
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "wk-hero-text",
			children: [
				/* @__PURE__ */ jsx(Title, {
					level: titleLevel,
					title: view.title,
					image: titleImage
				}),
				/* @__PURE__ */ jsx("p", {
					className: "wk-hero-facts",
					children: view.facts
				}),
				view.chips.length > 0 ? /* @__PURE__ */ jsx("ul", {
					className: "wk-hero-chips",
					"aria-label": chipsLabel,
					children: view.chips.map((c) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Chip, {
						status: c.tone,
						dot: c.tone === "run",
						children: c.label
					}) }, c.label))
				}) : null,
				view.overview ? /* @__PURE__ */ jsx("p", {
					className: "wk-hero-overview",
					children: view.overview
				}) : null,
				actions ? /* @__PURE__ */ jsx("div", {
					className: "wk-hero-actions",
					children: actions
				}) : null
			]
		})]
	});
}
export { WorkHero };
