import { artSize, paint } from "./paint.js";
// src/artwork/store.ts
var FONT_TIMEOUT = 1500;
var recipes = /* @__PURE__ */ new Map();
var bitmaps = /* @__PURE__ */ new Map();
var painted = /* @__PURE__ */ new Map();
var latest = /* @__PURE__ */ new Map();
function registerArtwork(id, recipe) {
	recipes.set(id, recipe);
}
var fonts = null;
function fontGate() {
	fonts ??= Promise.race([Promise.all([
		400,
		500,
		600
	].map((w) => document.fonts.load(`${w} 64px Geist`))), new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT))]).then(() => void 0, () => void 0);
	return fonts;
}
var queue = [];
var draining = false;
var pending = 0;
var waiters = /* @__PURE__ */ new Set();
function drain() {
	const job = queue.shift();
	if (!job) {
		draining = false;
		return;
	}
	job();
	setTimeout(drain, 0);
}
function enqueue(work) {
	return new Promise((resolve, reject) => {
		queue.push(() => void work().then(resolve, reject));
		if (!draining) {
			draining = true;
			setTimeout(drain, 0);
		}
	});
}
function track(p) {
	pending++;
	const done = () => {
		pending--;
		if (pending > 0) return;
		for (const w of waiters) w();
		waiters.clear();
	};
	p.then(done, done);
	return p;
}
var keyOf = (name, kind, size) => `${kind}:${name}:${size.w}x${size.h}`;
function painting(name, kind, size, recipe) {
	const key = keyOf(name, kind, size);
	let p = bitmaps.get(key);
	if (!p) {
		p = recipe ? track(fontGate().then(() => enqueue(() => {
			const canvas = paint(recipe, kind, size);
			return createImageBitmap(canvas).then((bitmap) => {
				canvas.width = 0;
				canvas.height = 0;
				painted.set(key, bitmap);
				latest.set(`${kind}:${name}`, bitmap);
				return bitmap;
			});
		}))) : Promise.reject(/* @__PURE__ */ new Error(`No artwork is registered for ${name}.`));
		bitmaps.set(key, p);
	}
	return p;
}
function artwork(id, kind, size = artSize[kind]) {
	return painting(id, kind, size, recipes.get(id));
}
var peekArtwork = (id, kind, size = artSize[kind]) => painted.get(keyOf(id, kind, size));
var peekAnyArtwork = (name, kind) => latest.get(`${kind}:${name}`);
var grey = (l) => ({
	l,
	c: 0,
	h: 0
});
function titleCard(title) {
	return {
		title,
		seed: [...title].reduce((s, ch) => s * 31 + ch.charCodeAt(0) | 0, 7),
		layers: [
			{
				kind: "sky",
				stops: [
					[0, grey(.3)],
					[.6, grey(.21)],
					[1, grey(.16)]
				]
			},
			{
				kind: "glow",
				at: {
					x: .12,
					y: .3
				},
				r: .7,
				color: grey(.42),
				strength: .35
			},
			{
				kind: "ruled",
				gap: .042,
				color: grey(.3)
			}
		],
		vignette: .4,
		grain: .05,
		type: {
			place: "top",
			align: "start",
			size: .125,
			weight: 600,
			color: grey(.94)
		}
	};
}
function titleCardArtwork(title, size = artSize.poster) {
	return painting(`title:${title}`, "poster", size, titleCard(title));
}
var frame = () => new Promise((r) => requestAnimationFrame(() => r()));
async function artworkSettled() {
	for (;;) {
		await frame();
		await frame();
		if (pending === 0) return;
		await new Promise((r) => waiters.add(r));
	}
}
export { artwork, artworkSettled, peekAnyArtwork, peekArtwork, registerArtwork, titleCardArtwork };
