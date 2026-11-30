import { toGamma } from "../palette/oklab.js";
import { blur } from "./art.js";
import { artAspect, cover, fieldGains, stain, stateAt } from "./field-state.js";
import { boundFor, fieldChroma, fitChroma, surfaceTones, toneMap } from "./tone.js";
// src/stage/css-stage.ts
var pad = 64;
var columns = 96;
function sampleArt(art, u, v, out) {
	if (!art) {
		out[0] = out[1] = out[2] = 0;
		return;
	}
	const x = Math.min(63, Math.max(0, u * 64 - .5));
	const y = Math.min(35, Math.max(0, v * 36 - .5));
	const x0 = Math.floor(x);
	const y0 = Math.floor(y);
	const x1 = Math.min(63, x0 + 1);
	const y1 = Math.min(35, y0 + 1);
	const fx = x - x0;
	const fy = y - y0;
	for (let c = 0; c < 3; c++) {
		const at = (xx, yy) => art[(yy * 64 + xx) * 4 + c] ?? 0;
		out[c] = (at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy;
	}
}
function paintField(state, theme, viewW, viewH, w, h, offset) {
	const out = new Uint8ClampedArray(new ArrayBuffer(w * h * 4));
	const fullW = viewW + offset * 2;
	const fullH = viewH + offset * 2;
	const [sx, sy, ox, oy] = cover(viewW, viewH, artAspect);
	const m = Math.max(viewW, viewH);
	const gain = fieldGains[theme];
	const ground = surfaceTones[theme].ground ** 3;
	const cap = fieldChroma[theme];
	const bound = boundFor(theme);
	const glows = state.glows.filter((g) => g.k > 0).map((g) => {
		const rgb = fitChroma(g.l, g.a, g.b);
		return {
			cx: (g.x - ox) / sx * (viewW / m),
			cy: (g.y - oy) / sy * (viewH / m),
			r: g.r,
			rgb: rgb.map((c) => c * gain.glow * g.k)
		};
	});
	const art = [
		0,
		0,
		0
	];
	for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
		const vx = ((i + .5) / w * fullW - offset) / viewW;
		const vy = ((j + .5) / h * fullH - offset) / viewH;
		sampleArt(state.art, vx * sx + ox, vy * sy + oy, art);
		const e = [
			(art[0] ?? 0) * gain.art,
			(art[1] ?? 0) * gain.art,
			(art[2] ?? 0) * gain.art
		];
		const px = vx * (viewW / m);
		const py = vy * (viewH / m);
		for (const g of glows) {
			const dx = (px - g.cx) / (g.r * 1.3);
			const dy = (py - g.cy) / g.r;
			const f = Math.exp(-.5 * (dx * dx + dy * dy));
			for (let c = 0; c < 3; c++) e[c] = (e[c] ?? 0) + (g.rgb[c] ?? 0) * f;
		}
		const t = Math.min(1, Math.max(0, (vy - .4) / .6));
		const fall = 1 - .6 * t * t * (3 - 2 * t);
		let lin;
		if (theme === "light") {
			const mx = Math.max(e[0] ?? 0, e[1] ?? 0, e[2] ?? 0);
			const wgt = mx / (mx + stain.soft) * fall;
			const tint = (c) => ground * (1 + (c / Math.max(mx, 1e-5) - 1) * wgt * stain.hue) * (1 - stain.dim * wgt);
			lin = [
				tint(e[0] ?? 0),
				tint(e[1] ?? 0),
				tint(e[2] ?? 0)
			];
		} else lin = [
			ground + (e[0] ?? 0) * fall,
			ground + (e[1] ?? 0) * fall,
			ground + (e[2] ?? 0) * fall
		];
		const toned = toneMap(lin, bound, cap);
		const k = (j * w + i) * 4;
		out[k] = toGamma(toned[0]) * 255;
		out[k + 1] = toGamma(toned[1]) * 255;
		out[k + 2] = toGamma(toned[2]) * 255;
		out[k + 3] = 255;
	}
	return out;
}
function createCssStage(host) {
	const make = () => {
		const c = document.createElement("canvas");
		c.className = "kit-css-layer";
		c.setAttribute("aria-hidden", "true");
		return c;
	};
	const bottom = make();
	const top = make();
	let last = null;
	let seen = {
		w: 0,
		h: 0
	};
	let drop = 0;
	let generation = 0;
	const ro = new ResizeObserver((entries) => {
		const r = entries[entries.length - 1]?.contentRect;
		if (!r || r.width === seen.w && r.height === seen.h) return;
		seen = {
			w: r.width,
			h: r.height
		};
		if (!last) return;
		paint(top, last.tr.to, last.theme);
		fade(0);
	});
	ro.observe(host);
	function paint(canvas, state, theme) {
		const rect = host.getBoundingClientRect();
		if (rect.width < 1 || rect.height < 1) return;
		const w = columns;
		const h = Math.max(1, Math.round(columns * (rect.height + 128) / (rect.width + 128)));
		if (canvas.width !== w) canvas.width = w;
		if (canvas.height !== h) canvas.height = h;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const sharp = Float32Array.from(paintField(state, theme, rect.width, rect.height, w, h, pad));
		const soft = blur(sharp, w, h, 2688 / (rect.width + 128));
		ctx.putImageData(new ImageData(Uint8ClampedArray.from(soft, (v, i) => (i & 3) === 3 ? 255 : v), w, h), 0, 0);
	}
	function settle() {
		const id = ++generation;
		const url = top.toDataURL();
		const img = new Image();
		img.src = url;
		img.decode().then(() => {
			if (id !== generation) return;
			host.style.backgroundImage = `url(${url})`;
			bottom.remove();
			top.remove();
		});
	}
	function fade(ms) {
		clearTimeout(drop);
		generation++;
		if (ms > 0) host.append(bottom, top);
		else {
			bottom.remove();
			host.append(top);
		}
		top.style.transition = "none";
		top.style.opacity = ms > 0 ? "0" : "1";
		if (ms <= 0) return settle();
		top.offsetWidth;
		top.style.transition = `opacity ${Math.round(ms)}ms ease`;
		top.style.opacity = "1";
		drop = window.setTimeout(settle, ms);
	}
	return {
		show(tr, now, theme) {
			last = {
				tr,
				theme
			};
			const remaining = tr.t0 + tr.duration - now;
			if (remaining > 16) paint(bottom, stateAt(tr, now), theme);
			paint(top, tr.to, theme);
			fade(remaining > 16 ? remaining : 0);
		},
		destroy() {
			clearTimeout(drop);
			generation++;
			host.style.backgroundImage = "";
			ro.disconnect();
			bottom.remove();
			top.remove();
		}
	};
}
export { createCssStage, paintField };
