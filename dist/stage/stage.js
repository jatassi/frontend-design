import { artwork } from "../artwork/store.js";
import { artFromSource } from "./art.js";
import { getStageConfig, subscribeStageConfig } from "./config.js";
import { getEnv, setStageMode, subscribeEnv } from "./env.js";
import { createField } from "./field.js";
// src/stage/stage.ts
var arts = /* @__PURE__ */ new WeakMap();
function artFor(source) {
	const hit = arts.get(source);
	if (hit) return hit;
	const made = artFromSource(source);
	arts.set(source, made);
	return made;
}
function lookFromConfig() {
	const config = getStageConfig();
	const env = getEnv();
	return {
		theme: config.theme,
		reduceMotion: env.reduceMotion,
		forceCss: config.overrides?.forceMode === "css"
	};
}
function build() {
	const field = createField("auto");
	let seq = 0;
	const sync = () => field.configure(lookFromConfig());
	subscribeStageConfig(sync);
	subscribeEnv(sync);
	field.subscribe(() => setStageMode(field.mode()));
	sync();
	const show = (palette, source) => field.show(palette, source ? artFor(source) : null);
	return {
		attach(canvas, cssHost) {
			sync();
			return field.attach(canvas, cssHost);
		},
		setScene(scene) {
			const mine = ++seq;
			if (!scene.backdrop) return show(scene.palette, null);
			artwork(scene.backdrop, "backdrop").then((bitmap) => mine === seq && show(scene.palette, bitmap), () => mine === seq && show(scene.palette, null));
		},
		setSceneWithBitmap(palette, source) {
			++seq;
			show(palette, source);
		},
		probe: field.probe
	};
}
var stage = null;
function createStage() {
	stage ??= build();
	return stage;
}
export { artFor, createStage };
