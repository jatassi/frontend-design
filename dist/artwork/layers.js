import { lchToSrgb, mixLch } from "../palette/oklab.js";
import { S, X, Y, between, disc, glow, lerp, rgba, vertical } from "./frame.js";
import { fbm1 } from "./noise.js";
// src/artwork/layers.ts
var TAU = Math.PI * 2;
function sky(f, { stops }) {
	const rows = stopRows(stops, f.h);
	const img = f.ctx.createImageData(f.w, f.h);
	const d = img.data;
	let s = f.seed * 7919 + 17;
	for (let y = 0; y < f.h; y++) {
		const row = rows[y];
		for (let x = 0; x < f.w; x++) {
			const i = (y * f.w + x) * 4;
			for (let k = 0; k < 3; k++) {
				s = Math.imul(s, 1664525) + 0x3c6ef35f | 0;
				const a = (s >>> 8) / 16777216;
				s = Math.imul(s, 1664525) + 0x3c6ef35f | 0;
				const b = (s >>> 8) / 16777216;
				d[i + k] = row[k] + a - b + .5;
			}
			d[i + 3] = 255;
		}
	}
	const tmp = document.createElement("canvas");
	tmp.width = f.w;
	tmp.height = f.h;
	tmp.getContext("2d")?.putImageData(img, 0, 0);
	f.ctx.drawImage(tmp, 0, 0);
}
function stopRows(stops, h) {
	const out = [];
	for (let y = 0; y < h; y++) {
		const t = (y + .5) / h;
		let j = 0;
		while (j < stops.length - 2 && stops[j + 1][0] < t) j++;
		const [a, ca] = stops[j];
		const [b, cb] = stops[Math.min(j + 1, stops.length - 1)];
		const u = b > a ? Math.min(1, Math.max(0, (t - a) / (b - a))) : 0;
		const e = u * u * (3 - 2 * u);
		out.push(Float64Array.from(lchToSrgb(mixLch(ca, cb, e * .65 + u * .35))));
	}
	return out;
}
var glowLayer = (f, l) => glow(f, l.at.x, l.at.y, l.r, l.color, l.strength, l.squash ?? 1);
var discLayer = (f, { disc: d }, rng) => {
	const { ctx } = f;
	if (d.halo) {
		glow(f, d.at.x, d.at.y, d.r * d.halo, d.haloColor ?? d.color, .55);
		glow(f, d.at.x, d.at.y, d.r * 2.2, d.haloColor ?? d.color, .5);
	}
	const cx = X(f, d.at.x);
	const cy = Y(f, d.at.y);
	const R = S(f, d.r);
	const g = ctx.createRadialGradient(cx - R * .25, cy - R * .3, R * .1, cx, cy, R);
	const edge = d.kind === "sun" ? {
		...d.color,
		l: d.color.l - .08,
		c: d.color.c * 1.15
	} : {
		...d.color,
		l: d.color.l - .1
	};
	g.addColorStop(0, rgba({
		...d.color,
		l: Math.min(1, d.color.l + .03)
	}));
	g.addColorStop(.75, rgba(d.color));
	g.addColorStop(1, rgba(edge));
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, R, 0, TAU);
	ctx.fillStyle = g;
	ctx.fill();
	if (d.kind === "moon") {
		ctx.clip();
		for (let i = 0; i < 9; i++) {
			const a = rng() * TAU;
			const r = R * Math.sqrt(rng()) * .8;
			const mr = R * between(rng, .12, .38);
			const m = ctx.createRadialGradient(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0, cx + Math.cos(a) * r, cy + Math.sin(a) * r, mr);
			m.addColorStop(0, rgba({
				...d.color,
				l: d.color.l - .12
			}, .35));
			m.addColorStop(1, rgba({
				...d.color,
				l: d.color.l - .12
			}, 0));
			ctx.fillStyle = m;
			ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
		}
	}
	ctx.restore();
};
var stars = (f, l, rng) => {
	const { ctx } = f;
	const n = Math.round(l.count * (f.right - f.left) * 1.5);
	ctx.save();
	for (let i = 0; i < n; i++) {
		const x = between(rng, f.left, f.right);
		const y = between(rng, l.top, l.bottom);
		const fade = 1 - (y - l.top) / (l.bottom - l.top);
		const b = rng() ** 3;
		const size = (.45 + b * 1.4) * (f.h / 960);
		ctx.fillStyle = rgba(l.color, (.25 + b * .75) * (.3 + .7 * fade));
		ctx.beginPath();
		ctx.arc(X(f, x), Y(f, y), size, 0, TAU);
		ctx.fill();
		if (b > .55) glow(f, x, y, .012 + b * .012, l.color, .35 * fade);
	}
	ctx.restore();
};
var ridges = (f, l) => {
	const { ctx } = f;
	const step = 3;
	for (let i = 0; i < l.count; i++) {
		const t = l.count === 1 ? 1 : i / (l.count - 1);
		const base = lerp(l.top, l.bottom, t);
		const amp = l.amplitude * lerp(.55, 1.25, t);
		const freq = lerp(3.4, 1.6, t);
		const seed = f.seed + i * 131;
		const crest = (x) => {
			const n = (fbm1(x * freq + i * 7.3, seed, 6, l.roughness) - .5) * 3;
			const ridge = 1 - Math.min(1, Math.abs(fbm1(x * freq * .55 + 3.1, seed + 9, 4, .45) - .5) * 4.5);
			return base - amp * (.35 + n * .45 + ridge * ridge * .7);
		};
		const color = mixLch(l.far, l.near, t ** .8);
		ctx.beginPath();
		ctx.moveTo(0, f.h);
		let peak = f.h;
		for (let px = 0; px <= f.w + step; px += step) {
			const y = Y(f, crest(f.left + px / f.h));
			peak = Math.min(peak, y);
			ctx.lineTo(px, y);
		}
		ctx.lineTo(f.w, f.h);
		ctx.closePath();
		ctx.fillStyle = vertical(f, peak / f.h, Math.min(1, base + .25), [[0, mixLch(color, l.haze, .18)], [1, color]]);
		ctx.fill();
		if (l.rim) {
			ctx.save();
			ctx.globalCompositeOperation = "screen";
			ctx.lineJoin = "round";
			for (const [w, a] of [[S(f, .006), .12], [S(f, .0016), .55]]) {
				ctx.beginPath();
				for (let px = 0; px <= f.w + step; px += step) ctx.lineTo(px, Y(f, crest(f.left + px / f.h)) + w * .3);
				ctx.strokeStyle = rgba(l.rim, a * (1 - t) ** 3);
				ctx.lineWidth = w;
				ctx.stroke();
			}
			ctx.restore();
		}
		if (i < l.count - 1) {
			const next = lerp(l.top, l.bottom, (i + 1) / (l.count - 1));
			ctx.fillStyle = vertical(f, base - amp * .4, next + .02, [[
				0,
				l.haze,
				0
			], [
				1,
				l.haze,
				.3 * (1 - t * .5)
			]]);
			ctx.fillRect(0, Y(f, base - amp * .4), f.w, Y(f, next - base + amp * .4 + .02));
		}
	}
};
var water = (f, l, rng) => {
	const { ctx } = f;
	const H = l.horizon;
	ctx.fillStyle = vertical(f, H, 1, [[0, l.far], [1, l.near]]);
	ctx.fillRect(0, Y(f, H), f.w, f.h - Y(f, H));
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	const lines = Math.round(520 * (f.right - f.left));
	for (let i = 0; i < lines; i++) {
		const depth = rng() ** 1.8;
		const y = H + (1 - H) * depth;
		const x = between(rng, f.left - .1, f.right);
		const len = (.02 + rng() * .12) * (.25 + depth);
		ctx.fillStyle = rgba(l.shimmer, (.05 + rng() * .12) * (1 - depth * .5));
		ctx.fillRect(X(f, x), Y(f, y), S(f, len), Math.max(.6, S(f, .0012 + depth * .003)));
	}
	if (l.glint) {
		const g = l.glint;
		for (let i = 0; i < 900; i++) {
			const depth = rng() ** 1.4;
			const y = H + .002 + (1 - H) * depth;
			const spread = g.width * (.3 + depth * 1.7);
			const off = (rng() + rng() + rng() - 1.5) * spread;
			const near = 1 - Math.min(1, Math.abs(off) / (spread * 1.3));
			const len = (.006 + rng() * .05) * (.4 + depth);
			ctx.fillStyle = rgba(g.color, (.15 + rng() * .6) * near * (1 - depth * .55));
			ctx.fillRect(X(f, g.x + off - len / 2), Y(f, y), S(f, len), Math.max(.6, S(f, .0011 + depth * .0028)));
		}
		glow(f, g.x, H + .01, g.width * 2.5, g.color, .25, .25);
	}
	ctx.restore();
	if (l.bars) {
		const { count, color } = l.bars;
		for (let i = 0; i < count; i++) {
			const depth = ((i + .6) / count) ** 1.7;
			const y0 = H + (1 - H) * depth;
			const thick = (.004 + depth * .06) * between(rng, .6, 1.2);
			const seed = f.seed + 400 + i * 17;
			const freq = lerp(5, 1.4, depth);
			const edge = (x, s) => fbm1(x * freq, seed + s, 4, .5) - .5;
			const tone = mixLch(color, l.far, (1 - depth) * .45);
			const lit = mixLch(tone, l.shimmer, .35);
			const step = 4;
			const under = [];
			ctx.beginPath();
			for (let px = -4; px <= f.w + step; px += step) {
				const x = f.left + px / f.h;
				const gap = fbm1(x * freq * .45 + i * 3, seed + 3, 3, .5);
				const open = Math.min(1, Math.max(0, (.66 - gap) / .14));
				const yTop = y0 + edge(x, 0) * thick * 2.2 + (1 - open) * thick * .5;
				const yBot = yTop + thick * open * open * (3 - 2 * open) * (.5 + .9 * (fbm1(x * freq * 1.3, seed + 8, 3) - .3));
				ctx.lineTo(px, Y(f, yTop));
				under.push([px, Y(f, yBot)]);
			}
			for (const [px, y] of under.reverse()) ctx.lineTo(px, y);
			ctx.closePath();
			ctx.fillStyle = vertical(f, y0 - thick, y0 + thick * 1.5, [
				[0, lit],
				[.4, tone],
				[1, mixLch(tone, {
					l: 0,
					c: 0,
					h: 0
				}, .15)]
			]);
			ctx.fill();
		}
	}
};
var posts = (f, l, rng) => {
	const { ctx } = f;
	for (let i = l.count - 1; i >= 0; i--) {
		const s = 1 / (1 + i / Math.max(1, l.count - 1) * 5);
		const x = lerp(l.to.x, l.from.x, s) + between(rng, -.004, .004);
		const y = lerp(l.to.y, l.from.y, s);
		const hgt = .09 * s;
		const w = Math.max(.8, S(f, .006 * s));
		ctx.fillStyle = rgba(l.color, .75 + .25 * s);
		ctx.fillRect(X(f, x) - w / 2, Y(f, y - hgt), w, S(f, hgt));
		ctx.fillStyle = rgba(l.color, .22 * s);
		ctx.fillRect(X(f, x) - w / 2, Y(f, y), w, S(f, hgt * .6));
	}
};
var planet = (f, l) => {
	const { ctx } = f;
	const cx = X(f, l.at.x);
	const cy = Y(f, l.at.y);
	const R = S(f, l.r);
	const a = l.light * Math.PI / 180;
	const lx = Math.cos(a);
	const ly = Math.sin(a);
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	for (const [w, al] of [
		[.09, .18],
		[.04, .3],
		[.014, .6]
	]) {
		const g = ctx.createRadialGradient(cx, cy, R * .98, cx, cy, R * (1 + w * l.glow));
		g.addColorStop(0, rgba(l.limb, al));
		g.addColorStop(1, rgba(l.limb, 0));
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(cx, cy, R * (1 + w * l.glow), 0, TAU);
		ctx.fill();
	}
	ctx.restore();
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, R, 0, TAU);
	ctx.clip();
	ctx.fillStyle = rgba(l.body);
	ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
	const rim = Math.min(.06, .012 / l.r);
	const g = ctx.createRadialGradient(cx, cy, R * (1 - rim * 4), cx, cy, R);
	g.addColorStop(0, rgba(l.limb, 0));
	g.addColorStop(.55, rgba(l.limb, .12));
	g.addColorStop(.85, rgba(l.limb, .5));
	g.addColorStop(1, rgba({
		...l.limb,
		l: Math.min(.97, l.limb.l + .12)
	}, 1));
	ctx.globalCompositeOperation = "screen";
	ctx.fillStyle = g;
	ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
	const wash = ctx.createRadialGradient(cx + lx * R, cy + ly * R, 0, cx + lx * R, cy + ly * R, R * 1.1);
	wash.addColorStop(0, rgba(l.limb, .14));
	wash.addColorStop(1, rgba(l.limb, 0));
	ctx.fillStyle = wash;
	ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
	ctx.globalCompositeOperation = "source-over";
	const shade = ctx.createLinearGradient(cx + lx * R, cy + ly * R, cx - lx * R, cy - ly * R);
	shade.addColorStop(0, rgba(l.body, 0));
	shade.addColorStop(.45, rgba(l.body, .2));
	shade.addColorStop(.8, rgba(l.body, .92));
	ctx.fillStyle = shade;
	ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
	ctx.restore();
};
var orbit = (f, l) => {
	const { ctx } = f;
	const cx = X(f, l.at.x);
	const cy = Y(f, l.at.y);
	const tilt = l.tilt * Math.PI / 180;
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	ctx.beginPath();
	ctx.ellipse(cx, cy, S(f, l.rx), S(f, l.ry), tilt, 0, TAU);
	ctx.strokeStyle = rgba(l.color, .5);
	ctx.lineWidth = Math.max(.8, S(f, .0013));
	if (l.dash) ctx.setLineDash([S(f, l.dash), S(f, l.dash * 1.6)]);
	ctx.stroke();
	ctx.restore();
	if (l.body) {
		const p = l.body.t * TAU;
		const ex = Math.cos(p) * l.rx;
		const ey = Math.sin(p) * l.ry;
		const x = l.at.x + ex * Math.cos(tilt) - ey * Math.sin(tilt);
		const y = l.at.y + ex * Math.sin(tilt) + ey * Math.cos(tilt);
		glow(f, x, y, l.body.r * 9, l.body.color, .5);
		disc(f, x, y, l.body.r, rgba(l.body.color));
	}
};
var trajectory = (f, l) => {
	const { ctx } = f;
	const p0 = l.from;
	const p2 = {
		x: 2 * l.apex.x - p0.x,
		y: p0.y
	};
	const c = {
		x: l.apex.x,
		y: 2 * l.apex.y - p0.y
	};
	const point = (t) => {
		const u = 1 - t;
		return [X(f, u * u * p0.x + 2 * u * t * c.x + t * t * p2.x), Y(f, u * u * p0.y + 2 * u * t * c.y + t * t * p2.y)];
	};
	ctx.save();
	ctx.lineCap = "round";
	ctx.lineWidth = Math.max(1, S(f, .0024));
	ctx.setLineDash([S(f, 1e-4), S(f, .011)]);
	for (const [from, to, a] of [[
		0,
		.5,
		.9
	], [
		.5,
		1,
		.3
	]]) {
		ctx.beginPath();
		for (let i = 0; i <= 80; i++) {
			const [x, y] = point(lerp(from, to, i / 80));
			if (i === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.strokeStyle = rgba(l.color, a);
		ctx.stroke();
	}
	ctx.restore();
	glow(f, l.apex.x, l.apex.y, l.body.r * 14, l.body.color, .35);
	glow(f, l.apex.x, l.apex.y, l.body.r * 4, l.body.color, .6);
	disc(f, l.apex.x, l.apex.y, l.body.r, rgba(l.body.color));
};
var ripples = (f, l) => {
	const { ctx } = f;
	const cx = X(f, l.at.x);
	const cy = Y(f, l.at.y);
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	for (let i = 1; i <= l.count; i++) {
		const t = i / l.count;
		const R = S(f, l.spacing * i ** 1.18);
		const seg = 220;
		ctx.beginPath();
		for (let k = 0; k <= seg; k++) {
			const a = k / seg * TAU;
			const w = 1 + l.wobble * (fbm1(Math.cos(a) * 1.6 + i * .37 + 10, f.seed + 77, 3) - .5) * (.4 + t);
			const x = cx + Math.cos(a) * R * w;
			const y = cy + Math.sin(a) * R * w * .42;
			if (k === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.closePath();
		const strong = i % 4 === 1;
		ctx.strokeStyle = rgba(l.color, (strong ? .55 : .28) * (1 - t) ** 1.2);
		ctx.lineWidth = Math.max(.7, S(f, (strong ? .0022 : .0011) * (.7 + t)));
		ctx.stroke();
	}
	ctx.restore();
	glow(f, l.at.x, l.at.y, l.spacing * 6, l.color, .5, .42);
	glow(f, l.at.x, l.at.y, l.spacing * 1.2, {
		...l.color,
		l: .97
	}, .8, .42);
};
var lanterns = (f, l, rng) => {
	const { ctx } = f;
	const items = Array.from({ length: Math.round(l.count * (f.right - f.left) * 1.5) }, () => {
		const z = rng();
		return {
			z,
			x: between(rng, f.left - .05, f.right + .05),
			y: lerp(l.top, l.bottom, z ** .7 * .8 + rng() * .2),
			tilt: between(rng, -.12, .12),
			lit: between(rng, .75, 1)
		};
	}).sort((a, b) => a.z - b.z);
	for (const it of items) {
		const size = lerp(.006, .05, it.z ** 2.6);
		const haze = .45 + .55 * it.z;
		glow(f, it.x, it.y, size * 7, l.glow, .22 * haze * it.lit);
		glow(f, it.x, it.y, size * 2.4, l.core, .35 * haze * it.lit);
		const w = S(f, size);
		const h = w * 1.28;
		ctx.save();
		ctx.translate(X(f, it.x), Y(f, it.y));
		ctx.rotate(it.tilt);
		const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
		g.addColorStop(0, rgba(l.edge, haze));
		g.addColorStop(.55, rgba(l.core, haze));
		g.addColorStop(1, rgba({
			...l.core,
			l: Math.min(.98, l.core.l + .1)
		}, haze));
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.roundRect(-w / 2, -h / 2, w, h, [
			w * .32,
			w * .32,
			w * .2,
			w * .2
		]);
		ctx.fill();
		if (it.z > .45) {
			ctx.strokeStyle = rgba(l.edge, .35 * haze);
			ctx.lineWidth = Math.max(.5, w * .025);
			for (const r of [.33, .66]) {
				ctx.beginPath();
				ctx.moveTo(-w / 2, -h / 2 + h * r);
				ctx.lineTo(w / 2, -h / 2 + h * r);
				ctx.stroke();
			}
		}
		ctx.restore();
	}
};
var beacon = (f, l) => {
	const { ctx } = f;
	const a = l.angle * Math.PI / 180;
	const spread = l.spread * Math.PI / 180;
	const lamp = {
		x: l.at.x,
		y: l.at.y - l.height
	};
	const lx = X(f, lamp.x);
	const ly = Y(f, lamp.y);
	const len = S(f, 2.2);
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	for (const [k, al] of [
		[1.6, .1],
		[1, .22],
		[.45, .32]
	]) {
		const g = ctx.createLinearGradient(lx, ly, lx + Math.cos(a) * len, ly + Math.sin(a) * len);
		g.addColorStop(0, rgba(l.beam, al));
		g.addColorStop(.25, rgba(l.beam, al * .55));
		g.addColorStop(1, rgba(l.beam, 0));
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.moveTo(lx, ly);
		ctx.lineTo(lx + Math.cos(a - spread * k) * len, ly + Math.sin(a - spread * k) * len);
		ctx.lineTo(lx + Math.cos(a + spread * k) * len, ly + Math.sin(a + spread * k) * len);
		ctx.closePath();
		ctx.fill();
	}
	ctx.restore();
	glow(f, lamp.x, lamp.y, .16, l.beam, .55);
	glow(f, lamp.x, lamp.y, .035, {
		...l.beam,
		l: .98
	}, .9);
	const base = l.at.y;
	ctx.fillStyle = rgba(l.color);
	ctx.beginPath();
	ctx.moveTo(X(f, l.at.x - .6), f.h * 1.2);
	for (let i = 0; i <= 120; i++) {
		const x = lerp(l.at.x - .6, l.at.x + .6, i / 120);
		const dx = Math.abs(x - l.at.x);
		const hump = Math.exp(-((dx / .12) ** 2)) * .035 + (fbm1(x * 14, f.seed + 5, 4) - .5) * .018;
		ctx.lineTo(X(f, x), Y(f, base + .012 - hump + Math.max(0, dx - .05) ** 1.4 * .9));
	}
	ctx.lineTo(X(f, l.at.x + .6), f.h * 1.2);
	ctx.fill();
	const bw = .036;
	const tw = .024;
	ctx.beginPath();
	ctx.moveTo(X(f, l.at.x - bw / 2), Y(f, base + .01));
	ctx.lineTo(X(f, l.at.x - tw / 2), Y(f, lamp.y + .022));
	ctx.lineTo(X(f, l.at.x + tw / 2), Y(f, lamp.y + .022));
	ctx.lineTo(X(f, l.at.x + bw / 2), Y(f, base + .01));
	ctx.fill();
	ctx.fillRect(X(f, l.at.x - .019), Y(f, lamp.y + .016), S(f, .038), S(f, .007));
	ctx.fillStyle = rgba({
		...l.beam,
		l: .96
	});
	ctx.fillRect(X(f, l.at.x - .009), Y(f, lamp.y - .009), S(f, .018), S(f, .025));
	ctx.fillStyle = rgba(l.color);
	ctx.beginPath();
	ctx.moveTo(X(f, l.at.x - .014), Y(f, lamp.y - .009));
	ctx.lineTo(X(f, l.at.x), Y(f, lamp.y - .026));
	ctx.lineTo(X(f, l.at.x + .014), Y(f, lamp.y - .009));
	ctx.fill();
};
var cranes = (f, l, rng) => {
	const { ctx } = f;
	const items = Array.from({ length: l.count }, (_, i) => ({
		z: (i + rng() * .6) / l.count,
		x: lerp(-1.05, .45, (i + .5) / l.count) + between(rng, -.05, .05),
		flip: rng() > .5 ? 1 : -1
	})).sort((a, b) => a.z - b.z);
	for (const it of items) {
		const s = lerp(.35, 1.1, it.z);
		const color = mixLch(l.far, l.near, it.z ** 1.3);
		const base = l.base - (1 - it.z) * .05;
		const leg = .2 * s;
		const span = .07 * s;
		const lw = Math.max(.8, S(f, .0045 * s));
		const x0 = it.x;
		ctx.strokeStyle = rgba(color);
		ctx.fillStyle = rgba(color);
		ctx.lineWidth = lw;
		ctx.lineCap = "butt";
		const line = (ax, ay, bx, by) => {
			ctx.beginPath();
			ctx.moveTo(X(f, ax), Y(f, ay));
			ctx.lineTo(X(f, bx), Y(f, by));
			ctx.stroke();
		};
		const top = base - leg;
		line(x0, base, x0 + span * .15, top);
		line(x0 + span, base, x0 + span * .85, top);
		line(x0, base - leg * .45, x0 + span, base - leg * .45);
		line(x0 + span * .08, base - leg * .45, x0 + span * .92, top + leg * .05);
		const boomY = top - .012 * s;
		ctx.fillRect(X(f, it.flip > 0 ? x0 - span * .6 : x0 - span * 1.6), Y(f, boomY), S(f, span * 3.2), Math.max(1, S(f, .008 * s)));
		ctx.fillRect(X(f, x0 + span * .2), Y(f, top - .03 * s), S(f, span * .6), S(f, .03 * s));
		line(x0 + span * .5, top - .07 * s, x0 + span * .5 + span * 2 * it.flip, boomY);
		line(x0 + span * .5, top - .07 * s, x0 + span * .5 - span * .8 * it.flip, boomY);
		line(x0 + span * .5, top - .07 * s, x0 + span * .5, top);
	}
	const quay = mixLch(l.far, l.near, 1);
	ctx.fillStyle = rgba(quay);
	ctx.fillRect(0, Y(f, l.base), f.w, f.h - Y(f, l.base));
	for (let i = 0; i < 60; i++) {
		const x = between(rng, f.left, f.right);
		const w = between(rng, .03, .07);
		const stack = Math.floor(between(rng, 1, 4));
		const z = rng();
		ctx.fillStyle = rgba(mixLch(l.far, l.near, .55 + z * .45));
		ctx.fillRect(X(f, x), Y(f, l.base - stack * .011), S(f, w), S(f, stack * .011 + .002));
	}
};
var rain = (f, l, rng) => {
	const { ctx } = f;
	const a = l.angle * Math.PI / 180;
	ctx.save();
	ctx.lineCap = "round";
	const n = Math.round(l.count * (f.right - f.left) * 1.5);
	for (let i = 0; i < n; i++) {
		const x = between(rng, f.left - .2, f.right);
		const y = between(rng, -.1, 1);
		const len = l.length * between(rng, .4, 1.2);
		ctx.strokeStyle = rgba(l.color, between(rng, .06, .28));
		ctx.lineWidth = Math.max(.5, S(f, between(rng, 6e-4, .0014)));
		ctx.beginPath();
		ctx.moveTo(X(f, x), Y(f, y));
		ctx.lineTo(X(f, x + Math.sin(a) * len), Y(f, y + Math.cos(a) * len));
		ctx.stroke();
	}
	ctx.restore();
};
var fog = (f, l, rng) => {
	const n = Math.round(14 * (f.right - f.left) * 1.5);
	for (let i = 0; i < n; i++) {
		const x = between(rng, f.left - .2, f.right + .2);
		const y = l.y + (rng() - .5) * l.height * .6;
		const r = between(rng, .25, .55);
		glow(f, x, y, r, l.color, l.density * between(rng, .5, 1), l.height / r * .9, "source-over");
	}
};
var bulb = (f, l) => {
	const { ctx } = f;
	ctx.strokeStyle = rgba(l.cord);
	ctx.lineWidth = Math.max(1, S(f, .0022));
	ctx.beginPath();
	ctx.moveTo(X(f, l.at.x), 0);
	ctx.lineTo(X(f, l.at.x), Y(f, l.at.y - l.r * 1.6));
	ctx.stroke();
	glow(f, l.at.x, l.at.y, l.r * 26, l.color, .42 * l.glow);
	glow(f, l.at.x, l.at.y, l.r * 9, l.color, .55 * l.glow);
	glow(f, l.at.x, l.at.y, l.r * 3, {
		...l.color,
		l: Math.min(.95, l.color.l + .15)
	}, .8 * l.glow);
	ctx.fillStyle = rgba(l.cord);
	ctx.fillRect(X(f, l.at.x - l.r * .42), Y(f, l.at.y - l.r * 1.7), S(f, l.r * .84), S(f, l.r * .85));
	const cx = X(f, l.at.x);
	const cy = Y(f, l.at.y);
	const R = S(f, l.r);
	const g = ctx.createRadialGradient(cx, cy + R * .1, 0, cx, cy, R);
	g.addColorStop(0, rgba({
		l: .99,
		c: .03,
		h: l.color.h
	}));
	g.addColorStop(.35, rgba({
		l: .9,
		c: l.color.c * .55,
		h: l.color.h
	}));
	g.addColorStop(1, rgba(l.color));
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.ellipse(cx, cy, R * .86, R, 0, 0, TAU);
	ctx.fill();
};
var floor = (f, l) => {
	const { ctx } = f;
	const y = Y(f, l.y);
	ctx.fillStyle = rgba(l.color);
	ctx.fillRect(0, y, f.w, f.h - y);
	if (l.light) glow(f, l.light.x, l.y + .04, l.light.width, l.light.color, .55, .16);
	const g = ctx.createLinearGradient(0, 0, f.w, 0);
	const cx = l.light ? X(f, l.light.x) / f.w : .5;
	g.addColorStop(0, rgba(l.edge, 0));
	g.addColorStop(Math.max(0, cx - .35), rgba(l.edge, .15));
	g.addColorStop(cx, rgba(l.edge, .9));
	g.addColorStop(Math.min(1, cx + .35), rgba(l.edge, .15));
	g.addColorStop(1, rgba(l.edge, 0));
	ctx.fillStyle = g;
	ctx.fillRect(0, y - Math.max(.6, S(f, 8e-4)), f.w, Math.max(1, S(f, .0018)));
};
var dots = (f, l) => {
	const { ctx } = f;
	const x0 = l.at.x - (l.cols - 1) * l.gap / 2;
	const y0 = l.at.y - (l.rows - 1) * l.gap / 2;
	ctx.lineWidth = Math.max(.8, S(f, .0018));
	for (let r = 0; r < l.rows; r++) for (let c = 0; c < l.cols; c++) {
		const x = X(f, x0 + c * l.gap);
		const y = Y(f, y0 + r * l.gap);
		ctx.beginPath();
		if (l.filled(c, r)) {
			ctx.arc(x, y, S(f, l.r), 0, TAU);
			ctx.fillStyle = rgba(l.fill);
			ctx.fill();
		} else {
			ctx.arc(x, y, S(f, l.r) - ctx.lineWidth / 2, 0, TAU);
			ctx.strokeStyle = rgba(l.color);
			ctx.stroke();
		}
	}
};
var ruled = (f, l) => {
	const { ctx } = f;
	ctx.fillStyle = rgba(l.color);
	const hgt = Math.max(.7, S(f, .0011));
	for (let y = l.gap * 1.5; y < 1; y += l.gap) ctx.fillRect(0, Y(f, y), f.w, hgt);
	if (l.margin) {
		ctx.fillStyle = rgba(l.margin.color);
		ctx.fillRect(X(f, l.margin.x), 0, hgt, f.h);
	}
};
var sketch = (f, l, rng) => {
	const { ctx } = f;
	ctx.save();
	ctx.strokeStyle = rgba(l.color);
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	const pencil = (pts, width, alpha) => {
		ctx.globalAlpha = alpha;
		ctx.lineWidth = Math.max(.6, S(f, width));
		ctx.beginPath();
		pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(X(f, x), Y(f, y)) : ctx.lineTo(X(f, x), Y(f, y)));
		ctx.stroke();
	};
	for (const pass of [0, 1]) {
		const pts = [];
		for (let i = 0; i <= 200; i++) {
			const x = lerp(f.left - .05, f.right + .05, i / 200);
			pts.push([x, l.y + (fbm1(x * 2.2, f.seed + 31, 5, .55) - .5) * .03 + (fbm1(x * 30, f.seed + pass * 9, 2) - .5) * .0025]);
		}
		pencil(pts, pass === 0 ? .0019 : .0011, pass === 0 ? .85 : .4);
	}
	for (let i = 0; i < l.marks; i++) {
		const x = between(rng, -.25, .2);
		const y = between(rng, .16, .36);
		const s = between(rng, .008, .016);
		const lift = between(rng, -.3, .3);
		const wing = (dir) => Array.from({ length: 7 }, (_, k) => {
			const t = k / 6;
			return [x + dir * s * t, y - s * (Math.sin(t * Math.PI) * .55 + lift * t) + s * .15 * t];
		});
		pencil(wing(-1), .0016, .8);
		pencil(wing(1), .0016, .8);
	}
	const sun = {
		x: .14,
		y: l.y - .2,
		r: .045
	};
	for (const off of [0, .004]) pencil(Array.from({ length: 64 }, (_, k) => {
		const a = k / 60 * TAU + off * 40;
		return [sun.x + off + Math.cos(a) * sun.r * (1 + (rng() - .5) * .02), sun.y + Math.sin(a) * sun.r];
	}), .0014, off ? .35 : .7);
	if (l.sprig) {
		ctx.strokeStyle = rgba(l.sprig);
		for (let i = 0; i < 14; i++) {
			const x = -.18 + between(rng, -.04, .04);
			const base = l.y + .004 + (fbm1(x * 2.2, f.seed + 31, 5, .55) - .5) * .03;
			const h = between(rng, .02, .06);
			const bend = between(rng, -.015, .02);
			pencil([
				[x, base],
				[x + bend * .4, base - h * .6],
				[x + bend, base - h]
			], .0015, .9);
		}
	}
	ctx.restore();
};
var road = (f, l) => {
	const { ctx } = f;
	const V = l.vanish;
	const near = 1.15;
	const yAt = (s) => V.y + (near - V.y) * s;
	ctx.fillStyle = vertical(f, V.y, 1, [
		[0, mixLch(l.surface, l.lamps.glow ? l.lamps.head : l.surface, .25)],
		[.3, l.surface],
		[1, {
			...l.surface,
			l: l.surface.l * .7
		}]
	]);
	ctx.beginPath();
	ctx.moveTo(X(f, V.x), Y(f, V.y));
	ctx.lineTo(X(f, V.x + l.width), Y(f, near));
	ctx.lineTo(X(f, V.x - l.width), Y(f, near));
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = rgba(l.line, .7);
	for (let k = 0; k < 30; k++) {
		const z0 = 1 + k * .9;
		const s0 = 1 / z0;
		const s1 = 1 / (z0 + .4);
		ctx.beginPath();
		ctx.moveTo(X(f, V.x - .006 * s0), Y(f, yAt(s0)));
		ctx.lineTo(X(f, V.x + .006 * s0), Y(f, yAt(s0)));
		ctx.lineTo(X(f, V.x + .006 * s1), Y(f, yAt(s1)));
		ctx.lineTo(X(f, V.x - .006 * s1), Y(f, yAt(s1)));
		ctx.fill();
	}
	const lamps = [];
	for (let k = l.lamps.count - 1; k >= 0; k--) for (const side of [-1, 1]) {
		const s = 1 / (1.1 + k * .85 + (side > 0 ? .42 : 0));
		lamps.push({
			x: V.x + side * l.width * 1.25 * s,
			y: yAt(s),
			s,
			side
		});
	}
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	for (const p of lamps) {
		const hx = p.x - p.side * l.width * .35 * p.s;
		glow(f, hx, p.y + .1 * p.s, .12 * p.s, l.lamps.head, .3, 2.6);
	}
	ctx.restore();
	for (const p of lamps) {
		const top = p.y - .9 * p.s;
		const hx = p.x - p.side * l.width * .35 * p.s;
		ctx.strokeStyle = rgba(l.lamps.post);
		ctx.lineWidth = Math.max(.6, S(f, .006 * p.s));
		ctx.beginPath();
		ctx.moveTo(X(f, p.x), Y(f, p.y));
		ctx.lineTo(X(f, p.x), Y(f, top + .02 * p.s));
		ctx.quadraticCurveTo(X(f, p.x), Y(f, top), X(f, hx), Y(f, top));
		ctx.stroke();
		glow(f, hx, top + .005 * p.s, .5 * p.s, l.lamps.head, .18 * l.lamps.glow);
		glow(f, hx, top + .005 * p.s, .12 * p.s, l.lamps.head, .5 * l.lamps.glow);
		ctx.fillStyle = rgba({
			...l.lamps.head,
			l: .96,
			c: l.lamps.head.c * .5
		});
		ctx.beginPath();
		ctx.ellipse(X(f, hx), Y(f, top + .006 * p.s), S(f, .018 * p.s), S(f, .005 * p.s), 0, 0, TAU);
		ctx.fill();
	}
};
var arch = (f, l) => {
	const { ctx } = f;
	const x0 = X(f, l.at.x - l.w / 2);
	const x1 = X(f, l.at.x + l.w / 2);
	const yb = Y(f, l.at.y);
	const yt = Y(f, l.at.y - l.h);
	const r = (x1 - x0) / 2;
	const path = (inset) => {
		ctx.beginPath();
		ctx.moveTo(x0 + inset, yb);
		ctx.lineTo(x0 + inset, yt + r);
		ctx.arc((x0 + x1) / 2, yt + r, r - inset, Math.PI, 0);
		ctx.lineTo(x1 - inset, yb);
		ctx.closePath();
	};
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	ctx.beginPath();
	const spread = S(f, l.w * 2.2);
	ctx.moveTo(x0, yb);
	ctx.lineTo(x1, yb);
	ctx.lineTo(x1 + spread, f.h + S(f, .1));
	ctx.lineTo(x0 + spread * .25, f.h + S(f, .1));
	ctx.closePath();
	const sg = ctx.createLinearGradient(0, yb, 0, f.h);
	sg.addColorStop(0, rgba(l.spill, .55));
	sg.addColorStop(1, rgba(l.spill, .06));
	ctx.fillStyle = sg;
	ctx.fill();
	ctx.restore();
	glow(f, l.at.x + l.w * .6, l.at.y + .06, l.w * 2.2, l.spill, .25, .3);
	const og = ctx.createLinearGradient(0, yt, 0, yb);
	og.addColorStop(0, rgba({
		...l.opening,
		l: l.opening.l - .08
	}));
	og.addColorStop(1, rgba({
		...l.opening,
		l: Math.min(.97, l.opening.l + .06)
	}));
	path(0);
	ctx.fillStyle = og;
	ctx.fill();
	ctx.save();
	path(0);
	ctx.clip();
	ctx.fillStyle = rgba(mixLch(l.wall, {
		l: 0,
		c: 0,
		h: 0
	}, .25));
	ctx.beginPath();
	ctx.moveTo(x0, yb);
	ctx.lineTo(x0, yt + r);
	ctx.arc((x0 + x1) / 2, yt + r, r, Math.PI, Math.PI * 1.5);
	ctx.lineTo((x0 + x1) / 2, yt + r * .35);
	ctx.arc((x0 + x1) / 2 + r * .14, yt + r, r * .86, Math.PI * 1.45, Math.PI, true);
	ctx.lineTo(x0 + r * .28, yb);
	ctx.closePath();
	ctx.fill();
	ctx.restore();
};
var shafts = (f, l, rng) => {
	const { ctx } = f;
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	const n = Math.round(l.count * Math.max(1, (f.right - f.left) * 1.3));
	const ox = X(f, l.from.x);
	const oy = Y(f, l.from.y);
	const len = S(f, l.length);
	for (let i = 0; i < n; i++) {
		const a = Math.PI / 2 + (rng() - .5) * l.spread * Math.PI / 180 * ((f.right - f.left) / .67) ** .5;
		const w = between(rng, .006, .03);
		const al = between(rng, .08, .28);
		for (const [k, m] of [
			[2.4, .3],
			[1, .6],
			[.4, .7]
		]) {
			const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len);
			g.addColorStop(0, rgba(l.color, 0));
			g.addColorStop(.18, rgba(l.color, al * m));
			g.addColorStop(.55, rgba(l.color, al * m * .35));
			g.addColorStop(1, rgba(l.color, 0));
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.moveTo(ox, oy);
			ctx.lineTo(ox + Math.cos(a - w * k) * len, oy + Math.sin(a - w * k) * len);
			ctx.lineTo(ox + Math.cos(a + w * k) * len, oy + Math.sin(a + w * k) * len);
			ctx.closePath();
			ctx.fill();
		}
	}
	ctx.restore();
};
var motes = (f, l, rng) => {
	const { ctx } = f;
	const n = Math.round(l.count * (f.right - f.left) * 1.5);
	for (let i = 0; i < n; i++) {
		const x = between(rng, f.left, f.right);
		const y = between(rng, l.top, l.bottom);
		const z = rng();
		const r = l.size * (.3 + z * z * 1.4);
		ctx.fillStyle = rgba(l.color, .2 + rng() * .5);
		ctx.beginPath();
		ctx.arc(X(f, x), Y(f, y), Math.max(.4, S(f, r)), 0, TAU);
		ctx.fill();
		if (z > .85) glow(f, x, y, r * 6, l.color, .25);
	}
};
var figures = (f, l, rng) => {
	const { ctx } = f;
	const items = Array.from({ length: l.count }, (_, i) => {
		const t = l.count === 1 ? .5 : i / (l.count - 1);
		const z = rng();
		return {
			x: l.x + (t - .5) * l.spread + between(rng, -.01, .01),
			z,
			h: l.height * between(rng, .86, 1.06),
			arc: Math.cos((t - .5) * Math.PI)
		};
	}).sort((a, b) => a.z - b.z);
	for (const it of items) {
		const s = lerp(.78, 1, it.z) * (.9 + .1 * it.arc);
		const base = l.base - it.arc * .02 + (it.z - .5) * .012;
		const w = l.height * .27 * s;
		const h = it.h * s;
		const color = rgba(l.color, lerp(.7, 1, it.z));
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.moveTo(X(f, it.x - w * .5), Y(f, base + .2));
		ctx.lineTo(X(f, it.x - w * .5), Y(f, base - h * .55));
		ctx.quadraticCurveTo(X(f, it.x - w * .48), Y(f, base - h), X(f, it.x), Y(f, base - h));
		ctx.quadraticCurveTo(X(f, it.x + w * .48), Y(f, base - h), X(f, it.x + w * .5), Y(f, base - h * .55));
		ctx.lineTo(X(f, it.x + w * .5), Y(f, base + .2));
		ctx.fill();
		disc(f, it.x, base - h - w * .42, w * .36, color);
	}
};
var pylons = (f, l) => {
	const { ctx } = f;
	const towers = [];
	for (let k = 0; k < l.count; k++) {
		const s = 1 / (1 + k * .55);
		towers.push({
			x: l.x + l.dir * (1 - s) * 1.1,
			y: l.base + .12 * s,
			s
		});
	}
	const arms = (t) => {
		const top = t.y - l.height * t.s;
		return [-1, 1].map((d) => [t.x + d * .055 * t.s, top + .03 * t.s]);
	};
	ctx.strokeStyle = rgba(l.color, .75);
	ctx.lineWidth = Math.max(.6, S(f, .0011));
	for (let k = 0; k < towers.length - 1; k++) {
		const a = arms(towers[k]);
		const b = arms(towers[k + 1]);
		for (let j = 0; j < 2; j++) {
			const [ax, ay] = a[j];
			const [bx, by] = b[j];
			const sag = .025 * towers[k].s;
			ctx.beginPath();
			ctx.moveTo(X(f, ax), Y(f, ay));
			ctx.quadraticCurveTo(X(f, (ax + bx) / 2), Y(f, (ay + by) / 2 + sag), X(f, bx), Y(f, by));
			ctx.stroke();
		}
	}
	for (const t of towers) {
		const H = l.height * t.s;
		const top = t.y - H;
		const wb = .06 * t.s;
		const wt = .012 * t.s;
		ctx.strokeStyle = rgba(l.color);
		ctx.lineWidth = Math.max(.6, S(f, .0028 * t.s));
		const at = (u, side) => [t.x + side * lerp(wb, wt, u ** .7) / 2, t.y - H * u];
		const seg = (p, q) => {
			ctx.beginPath();
			ctx.moveTo(X(f, p[0]), Y(f, p[1]));
			ctx.lineTo(X(f, q[0]), Y(f, q[1]));
			ctx.stroke();
		};
		seg(at(0, -1), at(1, -1));
		seg(at(0, 1), at(1, 1));
		const rungs = 7;
		ctx.lineWidth = Math.max(.5, S(f, .0014 * t.s));
		for (let i = 0; i < rungs; i++) {
			const u0 = (i / rungs) ** 1.1;
			const u1 = ((i + 1) / rungs) ** 1.1;
			seg(at(u0, -1), at(u1, 1));
			seg(at(u0, 1), at(u1, -1));
		}
		ctx.lineWidth = Math.max(.6, S(f, .003 * t.s));
		seg([t.x - .055 * t.s, top + .03 * t.s], [t.x + .055 * t.s, top + .03 * t.s]);
		seg([t.x - .035 * t.s, top + .075 * t.s], [t.x + .035 * t.s, top + .075 * t.s]);
		seg([t.x, top - .012 * t.s], [t.x, top]);
	}
};
var rows = (f, l, rng) => {
	const { ctx } = f;
	const V = l.vanish;
	const near = 1.25;
	ctx.fillStyle = vertical(f, V.y, 1, [[0, mixLch(l.ground, l.light, .35)], [1, {
		...l.ground,
		l: l.ground.l * .8
	}]]);
	ctx.fillRect(0, Y(f, V.y), f.w, f.h - Y(f, V.y));
	const spacing = .16;
	const half = Math.ceil(l.count / 2) + 6;
	ctx.save();
	for (let i = -half; i <= half; i++) {
		const xa = V.x + (i - .5) * spacing * 3;
		const xb = V.x + (i + .5) * spacing * 3;
		if (i % 2 === 0) continue;
		ctx.beginPath();
		ctx.moveTo(X(f, V.x), Y(f, V.y));
		ctx.lineTo(X(f, xa), Y(f, near));
		ctx.lineTo(X(f, xb), Y(f, near));
		ctx.closePath();
		ctx.fillStyle = rgba(l.light, .1);
		ctx.fill();
	}
	ctx.restore();
	const trees = [];
	for (let i = -half; i <= half; i++) for (let k = 0; k < 26; k++) {
		const s = 1 / (.55 + k * .45 + between(rng, -.04, .04));
		trees.push({
			x: V.x + i * spacing * 3 * s * (near - V.y) * 1.2,
			y: V.y + (near - V.y) * s * .92,
			s
		});
	}
	trees.sort((a, b) => a.s - b.s);
	for (const t of trees) {
		const r = .075 * t.s;
		if (t.y - r * 2 > 1.05) continue;
		ctx.fillStyle = rgba({
			...l.ground,
			l: l.ground.l * .55
		}, .5);
		ctx.beginPath();
		ctx.ellipse(X(f, t.x + r * .7), Y(f, t.y + r * .05), S(f, r * 1.5), S(f, r * .22), 0, 0, TAU);
		ctx.fill();
		ctx.fillStyle = rgba({
			...l.canopy,
			l: l.canopy.l * .55
		});
		ctx.fillRect(X(f, t.x) - Math.max(.5, S(f, r * .07)), Y(f, t.y - r * .9), Math.max(1, S(f, r * .14)), S(f, r * .9));
		const cy = t.y - r * 1.5;
		const puffs = 5;
		for (let k = 0; k < puffs; k++) {
			const a = k / puffs * TAU + rng() * .8;
			const d = r * between(rng, .3, .55);
			const pr = r * between(rng, .55, .75);
			const px = X(f, t.x + Math.cos(a) * d);
			const py = Y(f, cy + Math.sin(a) * d * .8);
			const R = S(f, pr);
			const g = ctx.createRadialGradient(px - R * .5, py - R * .55, R * .05, px, py, R);
			g.addColorStop(0, rgba(mixLch(l.canopy, l.light, .38)));
			g.addColorStop(.55, rgba(l.canopy));
			g.addColorStop(1, rgba({
				...l.canopy,
				l: l.canopy.l * .68
			}));
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(px, py, R, 0, TAU);
			ctx.fill();
		}
	}
	const haze = ctx.createLinearGradient(0, Y(f, V.y - .01), 0, Y(f, V.y + .12));
	haze.addColorStop(0, rgba(l.light, .7));
	haze.addColorStop(1, rgba(l.light, 0));
	ctx.fillStyle = haze;
	ctx.fillRect(0, Y(f, V.y - .01), f.w, S(f, .13));
};
var sparks = (f, l, rng) => {
	const { ctx } = f;
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	ctx.lineCap = "round";
	const n = Math.round(l.count * (f.right - f.left) * 1.5);
	for (let i = 0; i < n; i++) {
		const x = between(rng, f.left, f.right);
		const t = rng() ** 1.6;
		const y = lerp(l.from, l.to, t);
		const len = between(rng, .001, .004);
		const drift = between(rng, -.6, .9);
		const a = (1 - t) ** .7 * between(rng, .35, 1);
		ctx.strokeStyle = rgba(l.color, a);
		ctx.lineWidth = Math.max(.8, S(f, between(rng, .0018, .0034)));
		ctx.beginPath();
		ctx.moveTo(X(f, x), Y(f, y));
		ctx.lineTo(X(f, x + drift * len), Y(f, y - len));
		ctx.stroke();
		if (rng() > .6) glow(f, x, y, between(rng, .008, .022), l.color, .45 * a);
	}
	ctx.restore();
};
var painters = {
	sky,
	glow: glowLayer,
	disc: discLayer,
	stars,
	ridges,
	water,
	posts,
	planet,
	orbit,
	trajectory,
	ripples,
	lanterns,
	beacon,
	cranes,
	rain,
	fog,
	bulb,
	floor,
	dots,
	ruled,
	sketch,
	road,
	arch,
	shafts,
	motes,
	figures,
	pylons,
	rows,
	sparks
};
function paintLayer(f, layer, rng) {
	painters[layer.kind](f, layer, rng);
}
export { paintLayer };
