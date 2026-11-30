import { clamp01, labToLinear, linearToLab } from "../palette/oklab.js";
// src/stage/tone.ts
var knee = .8;
var fieldBound = {
	dark: {
		kind: "ceiling",
		at: .34
	},
	light: {
		kind: "floor",
		at: .9
	}
};
var boundFor = (theme) => fieldBound[theme];
var fieldChroma = {
	dark: .06,
	light: .035
};
function compressL(l, bound) {
	if (bound.kind === "ceiling") {
		const k = knee * bound.at;
		return l <= k ? l : k + (bound.at - k) * (1 - Math.exp(-(l - k) / (bound.at - k)));
	}
	const depth = 1 - l;
	const max = 1 - bound.at;
	const k = knee * max;
	return depth <= k ? l : 1 - (k + (max - k) * (1 - Math.exp(-(depth - k) / (max - k))));
}
var inGamut = (rgb) => rgb.every((v) => v >= 0 && v <= 1);
function fitChroma(l, a, b) {
	let rgb = labToLinear({
		l,
		a,
		b
	});
	if (!inGamut(rgb)) {
		let lo = 0;
		let hi = 1;
		for (let i = 0; i < 12; i++) {
			const mid = (lo + hi) / 2;
			if (inGamut(labToLinear({
				l,
				a: a * mid,
				b: b * mid
			}))) lo = mid;
			else hi = mid;
		}
		rgb = labToLinear({
			l,
			a: a * lo,
			b: b * lo
		});
	}
	return [
		clamp01(rgb[0]),
		clamp01(rgb[1]),
		clamp01(rgb[2])
	];
}
function toneMap(lin, bound, chromaCap) {
	const lab = linearToLab(Math.max(lin[0], 0), Math.max(lin[1], 0), Math.max(lin[2], 0));
	const l = Math.min(compressL(lab.l, bound), 1);
	const c = Math.hypot(lab.a, lab.b);
	const s = c > chromaCap ? chromaCap / c : 1;
	return fitChroma(l, lab.a * s, lab.b * s);
}
var surfaceTones = {
	dark: {
		ground: .15,
		panel: .182,
		band: .214,
		content: .246,
		overlay: .278,
		well: .13
	},
	light: {
		ground: .955,
		panel: 1,
		band: .968,
		content: 1,
		overlay: 1,
		well: .975
	}
};
var tintShare = .25;
var frostSpec = {
	alpha: .7,
	blur: 12,
	saturate: 2
};
Array.from({ length: 21 }, (_, i) => i / 20);
export { boundFor, compressL, fieldChroma, fitChroma, frostSpec, knee, surfaceTones, tintShare, toneMap };
