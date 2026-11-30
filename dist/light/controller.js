import { ambient } from "../ambient/react.js";
import { lightColour } from "../look.js";
import { lchToSrgb, mixLch } from "../palette/oklab.js";
import { oklchCss } from "../palette/palette.js";
import { getStageConfig, subscribeStageConfig } from "../stage/config.js";
import { getEnv, subscribeEnv } from "../stage/env.js";
import { createSurface } from "./emitter.js";
import { begin, easeOut, lit, release, resume, sample, timing } from "./source.js";
// src/light/controller.ts
var recipes = {
	card: {
		glows: ["wash", "ring"],
		vars: []
	},
	row: {
		glows: ["wash", "ring"],
		vars: []
	},
	ground: {
		glows: ["wash"],
		vars: []
	},
	raised: {
		glows: ["spec"],
		vars: [
			"--liA",
			"--nx",
			"--ny",
			"--sx",
			"--sy"
		]
	},
	chip: {
		glows: ["spec"],
		vars: [
			"--liA",
			"--nx",
			"--ny"
		]
	},
	text: {
		glows: [],
		vars: ["--liA"]
	}
};
var sources = /* @__PURE__ */ new Set();
var lights = /* @__PURE__ */ new Set();
var written = /* @__PURE__ */ new WeakMap();
var glowing = /* @__PURE__ */ new WeakMap();
var allVars = [
	"--liA",
	"--nx",
	"--ny",
	"--sx",
	"--sy"
];
var rootProps = [
	"--light-wash",
	"--light-rim",
	"--light-hot"
];
var stats = {
	frames: 0,
	scriptMs: [],
	paintMs: []
};
var frozen = null;
var raf = 0;
var timer = 0;
var order = 0;
var listening = false;
var shown = null;
var blend = null;
var rootWritten = "";
var settled = 8;
var now = () => frozen ?? performance.now() / 1e3;
var clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function radiusOf(el) {
	const read = (e) => Number.parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0;
	const own = read(el);
	return own > 0 || !el.firstElementChild ? own : read(el.firstElementChild);
}
var boxOf = (r) => ({
	left: r.left,
	top: r.top,
	width: r.width,
	height: r.height
});
function inView(b, scale) {
	const m = 240 * scale;
	return b.left + b.width > -m && b.top + b.height > -m && b.left < innerWidth + m && b.top < innerHeight + m;
}
var keep = (list, v) => {
	list.push(v);
	if (list.length > 240) list.shift();
};
function schedule() {
	if (raf || sources.size === 0) return;
	clearTimeout(timer);
	timer = 0;
	raf = requestAnimationFrame(frame);
}
var wake = () => {
	if (!raf) schedule();
};
var unsettle = () => {
	for (const s of sources) s.still = 0;
	wake();
};
var relayout = () => {
	receivers = null;
	for (const s of sources) s.still = Math.min(s.still, 7);
	wake();
};
var dragged = (e) => {
	if (e instanceof MouseEvent && e.buttons !== 0) unsettle();
};
var shifting = ({ target }) => {
	if (target instanceof Node && [...sources].some((s) => target.contains(s.host))) unsettle();
};
function listen(on) {
	if (on === listening) return;
	listening = on;
	const method = on ? "addEventListener" : "removeEventListener";
	window[method]("scroll", relayout, {
		capture: true,
		passive: true
	});
	window[method]("resize", relayout);
	window[method]("pointermove", dragged, {
		capture: true,
		passive: true
	});
	window[method]("transitionrun", shifting, true);
	window[method]("animationstart", shifting, true);
	const { resized, mutated } = watch();
	if (on) mutated.observe(document.body, {
		childList: true,
		subtree: true
	});
	else {
		mutated.disconnect();
		resized.disconnect();
		observed.clear();
		receivers = null;
	}
}
var subscribed = false;
function subscribe() {
	if (subscribed) return;
	subscribed = true;
	ambient().subscribe(wake);
	subscribeStageConfig(wake);
	subscribeEnv(wake);
}
function sameColour(a, b) {
	const eq = (x, y) => Math.abs(x.l - y.l) < 1e-4 && Math.abs(x.c - y.c) < 1e-4 && Math.abs(x.h - y.h) < .01;
	return eq(a.wash, b.wash) && eq(a.rim, b.rim) && eq(a.hot, b.hot);
}
function colourAt(t, reduced) {
	const { theme } = getStageConfig();
	let pick = null;
	for (const s of sources) if (s.runs.length && s.colour && (!pick || s.order > pick.order)) pick = s;
	const target = lightColour(pick?.colour ?? ambient().scene().palette, theme);
	if (!shown) {
		shown = target;
		return {
			colour: target,
			moving: false
		};
	}
	if (!blend || !sameColour(blend.to, target)) {
		if (sameColour(shown, target)) blend = {
			from: target,
			to: target,
			at: t
		};
		else blend = {
			from: shown,
			to: target,
			at: t
		};
	}
	const k = easeOut((t - blend.at) / (reduced ? timing.reduced : timing.glide * 1.2));
	const mix = (a, b) => k >= 1 ? b : mixLch(a, b, k);
	shown = {
		wash: mix(blend.from.wash, blend.to.wash),
		rim: mix(blend.from.rim, blend.to.rim),
		hot: mix(blend.from.hot, blend.to.hot)
	};
	return {
		colour: shown,
		moving: k < 1
	};
}
function writeRoot(c) {
	const values = [
		oklchCss(c.wash),
		oklchCss(c.rim),
		oklchCss(c.hot)
	];
	const key = values.join("|");
	if (key === rootWritten) return;
	rootWritten = key;
	const style = document.documentElement.style;
	rootProps.forEach((p, i) => style.setProperty(p, values[i] ?? ""));
}
function clearRoot() {
	if (!rootWritten) return;
	rootWritten = "";
	for (const p of rootProps) document.documentElement.style.removeProperty(p);
}
var unmoved = (a, b) => Math.abs(a.left - b.left) < .01 && Math.abs(a.top - b.top) < .01 && Math.abs(a.width - b.width) < .01 && Math.abs(a.height - b.height) < .01;
function placeOf(s) {
	if (s.placed && s.still >= settled) return s.placed;
	const host = boxOf(s.host.getBoundingClientRect());
	const el = s.follow ? (s.host.closest("[data-role]") ?? document).querySelector(s.follow) : null;
	const r = el?.getBoundingClientRect();
	const placed = {
		host,
		target: el && r && r.height > 0 ? {
			el,
			rect: boxOf(r)
		} : null
	};
	const was = s.placed;
	s.still = was !== null && unmoved(was.host, host) && was.target?.el === placed.target?.el && (!was.target || !placed.target || unmoved(was.target.rect, placed.target.rect)) ? s.still + 1 : 0;
	s.placed = placed;
	return placed;
}
function followOf(s, { host, target: aim }, t, scale, reduced) {
	if (!s.follow) {
		s.glide = null;
		return {
			follow: null,
			moving: false
		};
	}
	const top = host.left <= 1;
	if (!aim) {
		if (!s.glide) return {
			follow: null,
			moving: false
		};
		return {
			follow: {
				y: host.top + s.glide.to,
				top,
				row: null,
				landed: 9
			},
			moving: false
		};
	}
	const { el, rect: r } = aim;
	const target = r.top + r.height / 2 - host.top;
	const at = (g) => g.from + (g.to - g.from) * easeOut((t - g.at) / timing.glide);
	if (!s.glide) s.glide = {
		from: target,
		to: target,
		at: t,
		el
	};
	else if (s.glide.el !== el) s.glide = {
		from: reduced ? target : at(s.glide),
		to: target,
		at: t,
		el
	};
	else s.glide.to = target;
	const since = t - s.glide.at;
	return {
		follow: {
			y: host.top + (reduced ? target : at(s.glide)),
			top,
			row: {
				x: r.left + 60 * scale,
				y: r.top + r.height / 2
			},
			landed: since
		},
		moving: !reduced && since < 1.6
	};
}
var contains = (a, b) => a.left <= b.left + .5 && a.top <= b.top + .5 && a.left + a.width >= b.left + b.width - .5 && a.top + a.height >= b.top + b.height - .5;
var step = (x, n) => Math.round(x * n) / n;
function varOf(v, nx, ny, liA) {
	switch (v) {
		case "--liA": return liA.toFixed(2);
		case "--nx": return nx.toFixed(2);
		case "--ny": return ny.toFixed(2);
		case "--sx": return `${(-nx * 4 * liA).toFixed(1)}px`;
		case "--sy": return `${(-ny * 4 * liA + 1).toFixed(1)}px`;
	}
}
function write(el, vars, nx, ny, liA) {
	let cache = written.get(el);
	if (!cache) {
		cache = /* @__PURE__ */ new Map();
		written.set(el, cache);
	}
	for (const v of vars) {
		const value = varOf(v, step(nx, 20), step(ny, 20), step(liA, 50));
		if (cache.get(v) === value) continue;
		cache.set(v, value);
		el.style.setProperty(v, value);
	}
}
function makeGlow(el, name) {
	const box = document.createElement("span");
	box.className = "k-rx-glow";
	box.dataset.glow = name;
	box.setAttribute("aria-hidden", "true");
	const mark = () => ({
		el: document.createElement("i"),
		transform: "",
		opacity: ""
	});
	const marks = [mark(), mark()];
	box.append(marks[1].el, marks[0].el);
	if (name === "ring" && el.dataset.role === "sheet") el.prepend(box);
	else el.append(box);
	return {
		box,
		marks
	};
}
function glowsOf(el, names) {
	const have = glowing.get(el);
	if (have?.every((g) => g.box.parentNode === el)) return have;
	for (const g of have ?? []) g.box.remove();
	const made = names.map((n) => makeGlow(el, n));
	glowing.set(el, made);
	return made;
}
function show(m, { x, y, li }) {
	const opacity = li.toFixed(3);
	if (li > 0) {
		const transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
		if (m.transform !== transform) m.el.style.transform = m.transform = transform;
	}
	if (m.opacity !== opacity) m.el.style.opacity = m.opacity = opacity;
}
function unlight(el) {
	el.removeAttribute("data-lit");
	for (const v of allVars) el.style.removeProperty(v);
	written.delete(el);
	for (const g of glowing.get(el) ?? []) g.box.remove();
	glowing.delete(el);
}
var same = (a, b) => Math.abs(a.left - b.left) < 1.5 && Math.abs(a.top - b.top) < 1.5 && Math.abs(a.width - b.width) < 3 && Math.abs(a.height - b.height) < 3;
function waveAt(w, r, scale) {
	const right = r.left + r.width;
	const bottom = r.top + r.height;
	const near = Math.hypot(w.x - clamp(w.x, r.left, right), w.y - clamp(w.y, r.top, bottom));
	const far = Math.hypot(Math.max(Math.abs(w.x - r.left), Math.abs(w.x - right)), Math.max(Math.abs(w.y - r.top), Math.abs(w.y - bottom)));
	const off = w.at < near ? near - w.at : w.at > far ? w.at - far : 0;
	const f = w.i * Math.exp(-((off / w.width) ** 2)) * Math.exp(-near / (700 * scale));
	return f <= .002 ? null : {
		x: w.x,
		y: w.y,
		f
	};
}
var receivers = null;
var measuredFor = [];
var observed = /* @__PURE__ */ new Set();
var touchesReceiver = (n) => n instanceof Element && (n.hasAttribute("data-rx") || n.querySelector("[data-rx]") !== null);
var watchers = null;
var watch = () => watchers ??= {
	resized: new ResizeObserver(() => relayout()),
	mutated: new MutationObserver((records) => {
		if (records.some((r) => [...r.addedNodes, ...r.removedNodes].some(touchesReceiver))) relayout();
	})
};
function groundFrame(el) {
	return boxOf((getComputedStyle(el).position !== "static" ? el : el.offsetParent ?? document.documentElement).getBoundingClientRect());
}
var gap = (a, b) => Math.hypot(Math.max(0, a.left - (b.left + b.width), b.left - (a.left + a.width)), Math.max(0, a.top - (b.top + b.height), b.top - (a.top + a.height)));
function measure(hosts, scale) {
	const reach = 1400 * scale;
	const view = {
		left: -120,
		top: -120,
		width: innerWidth + 240,
		height: innerHeight + 240
	};
	const nodes = document.querySelectorAll("[data-rx]");
	const near = [];
	for (const el of nodes) {
		const box = boxOf(el.getBoundingClientRect());
		if (box.width === 0 && box.height === 0) continue;
		if (gap(box, view) > 0 || !hosts.some((h) => gap(box, h) <= reach)) continue;
		near.push({
			el,
			box,
			frame: box,
			kind: el.dataset.rx
		});
	}
	for (const r of near) if (r.kind === "ground") r.frame = groundFrame(r.el);
	const inReach = new Set(near.map((r) => r.el));
	const { resized } = watch();
	for (const el of observed) if (!inReach.has(el)) resized.unobserve(el);
	for (const el of inReach) if (!observed.has(el)) resized.observe(el);
	observed.clear();
	for (const el of inReach) observed.add(el);
	measuredFor = hosts;
	return near;
}
function receiversFor(hosts, scale) {
	const shifted = hosts.length !== measuredFor.length || hosts.some((h, i) => {
		const m = measuredFor[i];
		return !m || Math.abs(h.left - m.left) > .5 || Math.abs(h.top - m.top) > .5 || Math.abs(h.width - m.width) > .5 || Math.abs(h.height - m.height) > .5;
	});
	if (!receivers || shifted) receivers = measure(hosts, scale);
	return receivers;
}
function spotOf(s, li, r, frame, edge, scale) {
	if (s.f <= 0) return {
		spot: {
			x: 0,
			y: 0,
			li: 0
		},
		nx: 0,
		ny: 0
	};
	let lx = s.x / s.f;
	let ly = s.y / s.f;
	let nx = 0;
	let ny = 0;
	if (edge) {
		const qx = clamp(lx, r.left, r.left + r.width);
		const qy = clamp(ly, r.top, r.top + r.height);
		const dx = lx - qx;
		const dy = ly - qy;
		const d = Math.hypot(dx, dy);
		if (d > 0) {
			nx = dx / d;
			ny = dy / d;
			lx = qx + nx * Math.min(d, 26 * scale);
			ly = qy + ny * Math.min(d, 26 * scale);
		} else {
			const cx = lx - (r.left + r.width / 2);
			const cy = ly - (r.top + r.height / 2);
			const c = Math.hypot(cx, cy) || 1;
			nx = cx / c;
			ny = cy / c;
		}
	}
	return {
		spot: {
			x: lx - frame.left,
			y: ly - frame.top,
			li
		},
		nx,
		ny
	};
}
function lightReceivers({ emitters, waves, hosts }, scale, light) {
	const far = 520 * scale;
	const seen = /* @__PURE__ */ new Set();
	for (const { el, box: r, frame, kind } of receiversFor(hosts, scale)) {
		const recipe = kind ? recipes[kind] : void 0;
		if (!recipe || !el.isConnected || light && kind === "text") continue;
		const right = r.left + r.width;
		const bottom = r.top + r.height;
		const parts = [];
		for (const e of emitters) {
			const qx = clamp(e.x, r.left, right);
			const qy = clamp(e.y, r.top, bottom);
			const d = Math.hypot(e.x - qx, e.y - qy);
			const f = e.i / (1 + (d / e.reach) ** 2) * Math.exp(-d / far);
			if (f > .002) parts.push({
				x: e.x,
				y: e.y,
				f
			});
		}
		for (const { wave, host } of waves) {
			if (contains(r, host) || same(r, host)) continue;
			const hit = waveAt(wave, r, scale);
			if (hit) parts.push(hit);
		}
		if (parts.length === 0) continue;
		parts.sort((a, b) => b.f - a.f);
		const lead = parts[0];
		if (!lead) continue;
		const A = {
			x: 0,
			y: 0,
			f: 0
		};
		const B = {
			x: 0,
			y: 0,
			f: 0
		};
		for (const c of parts) {
			const s = Math.hypot(c.x - lead.x, c.y - lead.y) < 160 * scale ? A : B;
			s.x += c.x * c.f;
			s.y += c.y * c.f;
			s.f += c.f;
		}
		const liA = Math.min(1, 1 - Math.exp(-A.f * 1.35));
		if (liA < .004) continue;
		const edge = kind !== "ground";
		const first = spotOf(A, liA, r, frame, edge, scale);
		const second = spotOf(B, Math.min(1, 1 - Math.exp(-B.f * 1.35)), r, frame, edge, scale);
		const role = hosts.some((h) => same(h, r)) ? "host" : "";
		if (el.getAttribute("data-lit") !== role) el.setAttribute("data-lit", role);
		for (const g of glowsOf(el, recipe.glows)) {
			show(g.marks[0], first.spot);
			show(g.marks[1], second.spot);
		}
		write(el, recipe.vars, first.nx, first.ny, liA);
		seen.add(el);
	}
	for (const el of lights) if (!seen.has(el)) unlight(el);
	lights.clear();
	for (const el of seen) lights.add(el);
}
function clearAll() {
	for (const el of lights) unlight(el);
	lights.clear();
	clearRoot();
	shown = null;
	blend = null;
	listen(false);
}
var srgb = (c) => {
	const [r, g, b] = lchToSrgb(c);
	return [
		r / 255,
		g / 255,
		b / 255
	];
};
function frame() {
	raf = 0;
	const started = performance.now();
	const t = now();
	const env = getEnv();
	const scale = env.device === "phone" ? .72 : 1;
	const light = getStageConfig().theme === "light";
	const scene = {
		emitters: [],
		waves: [],
		hosts: []
	};
	const painted = [];
	let wait = 1e400;
	let parked = false;
	for (const s of sources) {
		if (s.runs.length === 0) continue;
		if (!s.host.isConnected) {
			s.runs = [];
			s.surface?.dispose();
			s.surface = null;
			continue;
		}
		const placed = placeOf(s);
		const { host } = placed;
		if (!inView(host, scale)) {
			parked = true;
			continue;
		}
		const { follow, moving } = followOf(s, placed, t, scale, env.reduceMotion);
		if (moving) wait = 0;
		const shape = {
			host,
			radius: s.radius,
			scale,
			follow
		};
		const own = [];
		s.runs = s.runs.filter((run) => {
			const out = sample(run, shape, t);
			if (!out) return false;
			own.push(...out.frame.emitters);
			if (out.frame.wave) scene.waves.push({
				wave: out.frame.wave,
				host
			});
			wait = Math.min(wait, out.still);
			return true;
		});
		if (s.runs.length === 0) {
			s.surface?.dispose();
			s.surface = null;
			continue;
		}
		scene.emitters.push(...own);
		scene.hosts.push(host);
		painted.push({
			s,
			host,
			emitters: own
		});
	}
	if (painted.length === 0) {
		if (!parked) {
			clearAll();
			return;
		}
		lightReceivers(scene, scale, light);
		listen(true);
		return;
	}
	listen(true);
	const { colour, moving } = colourAt(t, env.reduceMotion);
	if (moving) wait = 0;
	lightReceivers(scene, scale, light);
	writeRoot(colour);
	const wash = srgb(colour.wash);
	const hot = srgb(colour.hot);
	const seed = frozen !== null || env.reduceMotion ? 0 : t * 60 % 97;
	const modelled = performance.now();
	for (const { s, host, emitters } of painted) {
		s.surface ??= createSurface(s.host);
		s.surface.paint({
			host,
			radius: s.radius,
			scale,
			emitters,
			wash,
			hot,
			light,
			seed
		});
	}
	stats.frames++;
	keep(stats.scriptMs, modelled - started);
	keep(stats.paintMs, performance.now() - modelled);
	if (frozen !== null) return;
	if (wait === 0) raf = requestAnimationFrame(frame);
	else if (Number.isFinite(wait)) timer = window.setTimeout(schedule, wait * 1e3 + 5);
}
function attachLight(host) {
	subscribe();
	const s = {
		host,
		kind: null,
		active: false,
		runs: [],
		colour: null,
		follow: null,
		glide: null,
		placed: null,
		still: 0,
		radius: 0,
		surface: null,
		order: 0
	};
	sources.add(s);
	const start = (kind, t) => {
		s.radius = radiusOf(host);
		s.order = ++order;
		s.runs.push(begin(kind, t, getEnv().reduceMotion));
	};
	return {
		set({ kind, active, colour, follow }) {
			const t = now();
			if (kind !== s.kind) {
				s.runs = s.runs.map((r) => release(r, t));
				if (active && (kind === "alive" || s.kind !== null)) start(kind, t);
			} else if (active !== s.active) {
				if (!active) s.runs = s.runs.map((r) => release(r, t));
				else {
					const fading = s.runs.find((r) => r.kind === "alive" && !lit(r));
					if (kind === "alive" && fading?.kind === "alive") s.runs = s.runs.map((r) => r === fading ? resume(fading, t) : r);
					else start(kind, t);
				}
			}
			s.kind = kind;
			s.active = active;
			s.colour = colour ?? null;
			s.follow = follow ?? null;
			s.still = 0;
			schedule();
		},
		dispose() {
			s.surface?.dispose();
			sources.delete(s);
			if (sources.size === 0) {
				cancelAnimationFrame(raf);
				clearTimeout(timer);
				raf = 0;
				timer = 0;
				clearAll();
			} else schedule();
		}
	};
}
function freezeLight(at) {
	if (at === null) frozen = null;
	else {
		let latest = -1e400;
		for (const s of sources) for (const r of s.runs) latest = Math.max(latest, r.start);
		frozen = Number.isFinite(latest) ? latest + at : frozen ?? performance.now() / 1e3;
	}
	cancelAnimationFrame(raf);
	raf = 0;
	schedule();
}
function lightStats() {
	let running = 0;
	for (const s of sources) if (s.runs.length) running++;
	return {
		frames: stats.frames,
		sources: running,
		lit: lights.size,
		scriptMs: [...stats.scriptMs],
		paintMs: [...stats.paintMs]
	};
}
export { attachLight, freezeLight, lightStats };
