import { useEffect, useState } from "react";
import { artwork, peekArtwork } from "../artwork/store.js";
import { getStageConfig, subscribeStageConfig } from "../stage/config.js";
import { getEnv } from "../stage/env.js";
import { paintField } from "../stage/css-stage.js";
import { paletteMs, targetState } from "../stage/field-state.js";
import { artFor } from "../stage/stage.js";
import { ambient } from "./react.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/ambient/edges.tsx
var cols = 12;
var rows = 40;
var hex = (px, row) => {
	const sum = [
		0,
		0,
		0
	];
	for (let i = 0; i < cols; i++) for (let c = 0; c < 3; c++) sum[c] = (sum[c] ?? 0) + (px[(row * cols + i) * 4 + c] ?? 0);
	return `#${sum.map((v) => Math.round(v / cols).toString(16).padStart(2, "0")).join("")}`;
};
function edgeColours() {
	const { palette, backdrop } = ambient().scene();
	const { theme } = getStageConfig();
	const bitmap = backdrop ? peekArtwork(backdrop, "backdrop") : void 0;
	const state = targetState({
		palette,
		art: bitmap ? artFor(bitmap) : null
	});
	const px = paintField(state, theme, window.innerWidth, window.innerHeight, cols, rows, 0);
	return {
		top: hex(px, 0),
		bottom: hex(px, 39)
	};
}
function writeThemeColour(colour) {
	document.querySelector("meta[name=\"theme-color\"]")?.setAttribute("content", colour);
}
function EdgeStrips() {
	const [edges, setEdges] = useState(null);
	useEffect(() => {
		let settle = 0;
		let frame = 0;
		let live = true;
		const refresh = (delay) => {
			const next = edgeColours();
			setEdges(next);
			clearTimeout(settle);
			if (delay <= 0) writeThemeColour(next.top);
			else settle = window.setTimeout(() => writeThemeColour(next.top), delay);
		};
		const onScene = () => {
			const { backdrop } = ambient().scene();
			const ms = getEnv().reduceMotion ? 300 : paletteMs;
			if (!backdrop || peekArtwork(backdrop, "backdrop")) return refresh(ms);
			artwork(backdrop, "backdrop").then(() => live && ambient().scene().backdrop === backdrop && refresh(ms), () => void 0);
		};
		const onResize = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => refresh(0));
		};
		const offScene = ambient().subscribe(onScene);
		const offConfig = subscribeStageConfig(() => refresh(0));
		window.addEventListener("resize", onResize);
		refresh(0);
		return () => {
			live = false;
			offScene();
			offConfig();
			window.removeEventListener("resize", onResize);
			clearTimeout(settle);
			cancelAnimationFrame(frame);
		};
	}, []);
	const style = (colour) => colour ? { "--edge": colour } : void 0;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		className: "k-edge k-edge-top",
		style: style(edges?.top),
		"aria-hidden": "true"
	}), /* @__PURE__ */ jsx("div", {
		className: "k-edge k-edge-bottom",
		style: style(edges?.bottom),
		"aria-hidden": "true"
	})] });
}
export { EdgeStrips };
