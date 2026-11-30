import { lchToLab } from "../palette/oklab.js";
// src/stage/field-state.ts
function cssEase(x) {
	const [x1, y1, x2, y2] = [
		.25,
		.1,
		.25,
		1
	];
	const bez = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
	let t = x;
	for (let i = 0; i < 8; i++) {
		const err = bez(t, x1, x2) - x;
		const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
		if (Math.abs(err) < 1e-6 || d === 0) break;
		t = Math.min(1, Math.max(0, t - err / d));
	}
	return bez(t, y1, y2);
}
var artAspect = 64 / 36;
function cover(viewW, viewH, aspect) {
	const view = viewW / viewH;
	if (view > aspect) {
		const sy = aspect / view;
		return [
			1,
			sy,
			0,
			(1 - sy) / 2
		];
	}
	const sx = view / aspect;
	return [
		sx,
		1,
		(1 - sx) / 2,
		0
	];
}
var fieldGains = {
	dark: {
		art: .06,
		glow: .04
	},
	light: {
		art: .12,
		glow: .048
	}
};
var stain = {
	soft: .06,
	hue: .55,
	dim: .06
};
var glowSlots = 3;
var litGlows = 2;
var paletteMs = 1100;
var reducedMs = 300;
var dark = {
	x: .5,
	y: .4,
	r: .3,
	l: 0,
	a: 0,
	b: 0,
	k: 0
};
function targetState({ palette, art }) {
	const swatches = palette.swatches.slice(0, litGlows);
	const top = swatches[0]?.weight ?? 1;
	const glows = Array.from({ length: glowSlots }, (_, i) => {
		const s = swatches[i];
		if (!s) return dark;
		const rel = s.weight / top;
		const lab = lchToLab({
			l: .62,
			c: Math.min(s.color.c, .16),
			h: s.color.h
		});
		return {
			x: s.at.x,
			y: Math.min(s.at.y, .8),
			r: .2 + .14 * rel,
			l: lab.l,
			a: lab.a,
			b: lab.b,
			k: .45 + .55 * Math.sqrt(rel)
		};
	});
	return {
		art: art?.lin ?? null,
		glows
	};
}
var lerp = (a, b, t) => a + (b - a) * t;
function lerpGlow(a, b, t) {
	return {
		x: lerp(a.x, b.x, t),
		y: lerp(a.y, b.y, t),
		r: lerp(a.r, b.r, t),
		l: lerp(a.l, b.l, t),
		a: lerp(a.a, b.a, t),
		b: lerp(a.b, b.b, t),
		k: lerp(a.k, b.k, t)
	};
}
var permutations = (n) => n <= 1 ? [[0]] : permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [
	...p.slice(0, i),
	n - 1,
	...p.slice(i)
]));
function cost(a, b) {
	if (a.k <= 0 || b.k <= 0) return 0;
	return Math.hypot(a.l - b.l, a.a - b.a, a.b - b.b) + .3 * Math.hypot(a.x - b.x, a.y - b.y);
}
function matchGlows(from, to) {
	let best = to.slice();
	let bestCost = 1e400;
	for (const p of permutations(to.length)) {
		const order = p.map((i) => to[i] ?? dark);
		const c = order.reduce((sum, g, i) => sum + cost(from[i] ?? dark, g), 0);
		if (c < bestCost) {
			bestCost = c;
			best = order;
		}
	}
	const f = from.map((g, i) => {
		const t = best[i] ?? dark;
		return g.k <= 0 ? {
			...t,
			k: 0
		} : g;
	});
	return {
		from: f,
		to: best.map((g, i) => {
			const s = f[i] ?? dark;
			return g.k <= 0 ? {
				...s,
				k: 0
			} : g;
		})
	};
}
function startTransition(current, next, now, reduceMotion) {
	const glide = !reduceMotion;
	const matched = glide ? matchGlows(current.glows, next.glows) : {
		from: current.glows.slice(),
		to: next.glows.slice()
	};
	return {
		from: {
			...current,
			glows: matched.from
		},
		to: {
			...next,
			glows: matched.to
		},
		t0: now,
		duration: reduceMotion ? 300 : paletteMs,
		glide
	};
}
var settled = (state, now) => ({
	from: state,
	to: state,
	t0: now - paletteMs,
	duration: paletteMs,
	glide: true
});
function mixAt(tr, now) {
	const p = Math.min(1, Math.max(0, (now - tr.t0) / tr.duration));
	const e = cssEase(p);
	const glows = tr.glide ? tr.from.glows.map((g, i) => lerpGlow(g, tr.to.glows[i] ?? dark, e)) : [...tr.from.glows.map((g) => ({
		...g,
		k: g.k * (1 - e)
	})), ...tr.to.glows.map((g) => ({
		...g,
		k: g.k * e
	}))];
	return {
		artA: tr.from.art,
		artB: tr.to.art,
		mix: e,
		glows,
		done: p >= 1
	};
}
function lerpArt(a, b, t) {
	if (a === b) return a;
	if (t >= 1) return b;
	if (t <= 0) return a;
	const n = (a ?? b)?.length ?? 0;
	const out = new Float32Array(n);
	for (let i = 0; i < n; i++) out[i] = lerp(a?.[i] ?? 0, b?.[i] ?? 0, t);
	return out;
}
function stateAt(tr, now) {
	const m = mixAt(tr, now);
	if (m.done) return tr.to;
	const glows = tr.glide ? m.glows : m.mix < .5 ? tr.from.glows : tr.to.glows;
	return {
		art: lerpArt(tr.from.art, tr.to.art, m.mix),
		glows
	};
}
export { artAspect, cover, fieldGains, mixAt, paletteMs, reducedMs, settled, stain, startTransition, stateAt, targetState };
