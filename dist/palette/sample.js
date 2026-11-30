import { artwork } from "../artwork/store.js";
import { labToLch, linearByte, linearToLab } from "./oklab.js";
import { neutralPalette } from "./palette.js";
// src/palette/sample.ts
var K = 4;
var ITERATIONS = 6;
var AB_SCALE = 2;
var MIN_CLUSTER = .06;
var MIN_CHROMATIC = .03;
var SAMPLE_WIDTH = 48;
var SAMPLE_HEIGHT = 27;
var smoothstep = (a, b, x) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
function samplePixels(rgba, width, height, source = "neutral") {
	const n = width * height;
	const L = new Float64Array(n);
	const A = new Float64Array(n);
	const B = new Float64Array(n);
	const W = new Float64Array(n);
	let sumL = 0;
	let chromatic = 0;
	let area = 0;
	for (let y = 0; y < height; y++) {
		const ny = (y + .5) / height * 2 - 1;
		for (let x = 0; x < width; x++) {
			const i = y * width + x;
			const nx = (x + .5) / width * 2 - 1;
			const centre = 1 - .3 * ((nx * nx + ny * ny) / 2);
			const lab = linearToLab(linearByte[rgba[i * 4]], linearByte[rgba[i * 4 + 1]], linearByte[rgba[i * 4 + 2]]);
			const c = Math.hypot(lab.a, lab.b);
			const colour = smoothstep(.02, .08, c);
			L[i] = lab.l;
			A[i] = lab.a * AB_SCALE;
			B[i] = lab.b * AB_SCALE;
			W[i] = colour * c * c * Math.max(0, 1 - Math.abs(lab.l - .6) * 1.4) * centre;
			sumL += lab.l;
			chromatic += colour * centre;
			area += centre;
		}
	}
	const meanL = n > 0 ? sumL / n : neutralPalette.meanL;
	const total = W.reduce((s, w) => s + w, 0);
	if (n === 0 || total <= 0 || chromatic / area < MIN_CHROMATIC) return {
		...neutralPalette,
		source,
		meanL
	};
	const centres = seed(L, A, B, W, total);
	const assign = new Int32Array(n);
	for (let it = 0; it < ITERATIONS; it++) {
		for (let i = 0; i < n; i++) if (W[i] > 0) assign[i] = nearest(centres, L[i], A[i], B[i]);
		const acc = centres.map(() => ({
			w: 0,
			l: 0,
			a: 0,
			b: 0
		}));
		for (let i = 0; i < n; i++) {
			const w = W[i];
			if (w <= 0) continue;
			const k = acc[assign[i]];
			k.w += w;
			k.l += L[i] * w;
			k.a += A[i] * w;
			k.b += B[i] * w;
		}
		acc.forEach((k, j) => {
			if (k.w > 0) centres[j] = [
				k.l / k.w,
				k.a / k.w,
				k.b / k.w
			];
		});
	}
	const sums = centres.map(() => ({
		w: 0,
		x: 0,
		y: 0
	}));
	for (let i = 0; i < n; i++) {
		const w = W[i];
		if (w <= 0) continue;
		const s = sums[nearest(centres, L[i], A[i], B[i])];
		s.w += w;
		s.x += (i % width + .5) / width * w;
		s.y += (Math.floor(i / width) + .5) / height * w;
	}
	const kept = centres.map((c, j) => ({
		c,
		...sums[j]
	})).filter((s) => s.w / total >= MIN_CLUSTER);
	const keptWeight = kept.reduce((s, k) => s + k.w, 0);
	const swatches = kept.map(({ c, w, x, y }) => ({
		color: labToLch({
			l: c[0],
			a: c[1] / AB_SCALE,
			b: c[2] / AB_SCALE
		}),
		weight: w / keptWeight,
		at: {
			x: x / w,
			y: y / w
		}
	})).sort((p, q) => q.weight - p.weight);
	return {
		source,
		key: swatches[0].color,
		swatches,
		meanL,
		colourless: false
	};
}
var dist2 = (p, l, a, b) => (p[0] - l) ** 2 + (p[1] - a) ** 2 + (p[2] - b) ** 2;
function nearest(centres, l, a, b) {
	let best = 0;
	let bestD = 1e400;
	centres.forEach((c, j) => {
		const d = dist2(c, l, a, b);
		if (d < bestD) {
			bestD = d;
			best = j;
		}
	});
	return best;
}
function seed(L, A, B, W, total) {
	let ml = 0;
	let ma = 0;
	let mb = 0;
	W.forEach((w, i) => {
		ml += L[i] * w;
		ma += A[i] * w;
		mb += B[i] * w;
	});
	const mean = [
		ml / total,
		ma / total,
		mb / total
	];
	const centres = [];
	const reach = new Float64Array(W.length).map((_, i) => dist2(mean, L[i], A[i], B[i]));
	while (centres.length < K) {
		let best = -1;
		let bestScore = 1e-12;
		for (let i = 0; i < W.length; i++) {
			const score = W[i] * reach[i];
			if (score > bestScore) {
				bestScore = score;
				best = i;
			}
		}
		if (best < 0) break;
		const c = [
			L[best],
			A[best],
			B[best]
		];
		centres.push(c);
		for (let i = 0; i < W.length; i++) {
			const d = dist2(c, L[i], A[i], B[i]);
			if (centres.length === 1 || d < reach[i]) reach[i] = d;
		}
	}
	if (centres.length === 0) centres.push(mean);
	return centres;
}
function surface(w, h) {
	if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
	const c = document.createElement("canvas");
	c.width = w;
	c.height = h;
	return c;
}
function sampleImage(image, source = "neutral") {
	const midW = 192;
	const midH = 108;
	const mid = surface(midW, midH).getContext("2d", { willReadFrequently: false });
	const out = surface(SAMPLE_WIDTH, SAMPLE_HEIGHT).getContext("2d", { willReadFrequently: true });
	if (!mid || !out) throw new Error("This browser has no 2D canvas to sample artwork with.");
	mid.imageSmoothingQuality = "high";
	mid.drawImage(image, 0, 0, midW, midH);
	out.imageSmoothingQuality = "high";
	out.drawImage(mid.canvas, 0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
	return samplePixels(out.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT).data, SAMPLE_WIDTH, SAMPLE_HEIGHT, source);
}
var palettes = /* @__PURE__ */ new Map();
var settled = /* @__PURE__ */ new Map();
function artworkPalette(id) {
	let p = palettes.get(id);
	if (!p) {
		p = artwork(id, "backdrop").then((bitmap) => {
			const palette = sampleImage(bitmap, id);
			settled.set(id, palette);
			return palette;
		});
		palettes.set(id, p);
	}
	return p;
}
var peekPalette = (id) => settled.get(id);
export { artworkPalette, peekPalette, samplePixels };
