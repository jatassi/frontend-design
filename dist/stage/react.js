import { useEffect, useRef, useSyncExternalStore } from "react";
import { getEnv, subscribeEnv } from "./env.js";
import { configureStage } from "./config.js";
import { createStage } from "./stage.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/stage/react.tsx
function useEnv() {
	return useSyncExternalStore(subscribeEnv, getEnv, getEnv);
}
function writeRootFlags(env) {
	const root = document.documentElement.dataset;
	root.stage = env.mode === "gl" ? "gl" : "css";
	root.motion = env.reduceMotion ? "reduce" : "full";
	root.transparency = env.reduceTransparency ? "reduce" : "full";
	root.device = env.device;
}
function StageCanvas() {
	const env = useEnv();
	const canvas = useRef(null);
	const css = useRef(null);
	useEffect(() => writeRootFlags(env), [env]);
	useEffect(() => {
		if (!canvas.current || !css.current) return;
		return createStage().attach(canvas.current, css.current);
	}, []);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("canvas", {
		ref: canvas,
		className: "kit-stage",
		"aria-hidden": "true"
	}), /* @__PURE__ */ jsx("div", {
		ref: css,
		className: "kit-stage-css",
		"aria-hidden": "true"
	})] });
}
export { StageCanvas, configureStage, useEnv };
