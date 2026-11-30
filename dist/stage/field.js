import { neutralPalette } from "../palette/palette.js";
import { createCssStage } from "./css-stage.js";
import { mixAt, settled, startTransition, stateAt, targetState } from "./field-state.js";
import { createGlField } from "./gl/renderer.js";
// src/stage/field.ts
var grid = Array.from({ length: 25 }, (_, i) => ({
	x: (i % 5 + .5) / 5,
	y: (Math.floor(i / 5) + .5) / 5
}));
var window30 = 30;
var overLimit = 20;
function createField(backend = "auto") {
	let look = {
		theme: "dark",
		reduceMotion: false,
		forceCss: false
	};
	let palette = neutralPalette;
	let art = null;
	let tr = settled(targetState({
		palette,
		art
	}), 0);
	let drawn = false;
	let moving = false;
	let gl = null;
	let css = null;
	let lost = false;
	let size = {
		w: 0,
		h: 0
	};
	let rung = 0;
	let frames = 0;
	let raf = 0;
	let continuing = false;
	let lastT = 0;
	let interval = 1e3 / 60;
	const overs = [];
	let dirty = true;
	const listeners = /* @__PURE__ */ new Set();
	const mode = () => !gl ? "css" : lost ? "lost" : "gl";
	const active = () => {
		if (backend === "css") return css ? "css" : "none";
		if (gl && !lost && !(backend === "auto" && look.forceCss)) return "gl";
		return backend === "gl" ? "none" : css ? "css" : "none";
	};
	const notify = () => {
		for (const fn of listeners) fn();
	};
	const sizes = () => {
		const dpr = window.devicePixelRatio || 1;
		return {
			cssW: size.w,
			cssH: size.h,
			screenDpr: Math.min(dpr, rung === 1 ? 1.5 : 2)
		};
	};
	function cssSync() {
		if (active() !== "css" || !css) return;
		css.show(tr, performance.now(), look.theme);
		drawn = true;
	}
	function draw(now, counted = true) {
		if (active() !== "gl" || !gl || size.w < 1) return false;
		const mix = mixAt(tr, now);
		if (!mix.done || moving) dirty = true;
		moving = !mix.done;
		gl.render({
			mix,
			theme: look.theme
		}, dirty);
		dirty = false;
		drawn = true;
		if (counted) frames++;
		return !mix.done;
	}
	function measure(t) {
		if (continuing && rung === 0) {
			const delta = t - lastT;
			if (delta > 0) interval = Math.min(interval, Math.max(4, delta));
			overs.push(delta > interval * 1.5);
			if (overs.length > window30) overs.shift();
			if (overs.filter(Boolean).length >= overLimit) {
				rung = 1;
				gl?.resize(sizes());
				dirty = true;
			}
		}
		lastT = t;
	}
	function frame(t) {
		raf = 0;
		measure(t);
		const animating = draw(performance.now());
		continuing = animating;
		if (animating) schedule();
	}
	function schedule() {
		if (raf || document.visibilityState === "hidden" || active() !== "gl") return;
		raf = requestAnimationFrame(frame);
	}
	function cancel() {
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
		continuing = false;
	}
	function renderNow() {
		cancel();
		if (draw(performance.now())) schedule();
	}
	function retarget() {
		const now = performance.now();
		const next = targetState({
			palette,
			art
		});
		tr = drawn ? startTransition(stateAt(tr, now), next, now, look.reduceMotion) : settled(next, now);
		dirty = true;
		schedule();
		cssSync();
	}
	function onVisibility() {
		if (document.visibilityState === "hidden") cancel();
		else {
			dirty = true;
			schedule();
		}
	}
	function resized(w, h) {
		size = {
			w,
			h
		};
		gl?.resize(sizes());
		dirty = true;
		renderNow();
	}
	return {
		attach(canvas, cssHost) {
			gl = backend !== "css" && canvas ? createGlField(canvas, {
				lost() {
					lost = true;
					cancel();
					notify();
					cssSync();
				},
				restored() {
					lost = false;
					gl?.resize(sizes());
					dirty = true;
					renderNow();
					notify();
				}
			}) : null;
			css = backend !== "gl" && cssHost ? createCssStage(cssHost) : null;
			const observed = canvas ?? cssHost;
			const ro = new ResizeObserver((entries) => {
				const r = entries[entries.length - 1]?.contentRect;
				if (r) resized(r.width, r.height);
			});
			if (observed) ro.observe(observed);
			const onDpr = () => resized(size.w, size.h);
			window.addEventListener("resize", onDpr);
			document.addEventListener("visibilitychange", onVisibility);
			notify();
			cssSync();
			return () => {
				ro.disconnect();
				window.removeEventListener("resize", onDpr);
				document.removeEventListener("visibilitychange", onVisibility);
				cancel();
				gl?.destroy();
				css?.destroy();
				gl = null;
				css = null;
				drawn = false;
				notify();
			};
		},
		show(nextPalette, nextArt) {
			if (nextPalette === palette && nextArt === art) return;
			palette = nextPalette;
			art = nextArt;
			retarget();
		},
		configure(next) {
			const prev = look;
			look = next;
			if (prev.theme !== next.theme || prev.forceCss !== next.forceCss) {
				dirty = true;
				if (active() === "gl") renderNow();
				else cancel();
				cssSync();
			}
			if (prev.forceCss !== next.forceCss) notify();
		},
		renderNow,
		mode,
		active,
		probe(points = []) {
			const settledNow = raf === 0 && mixAt(tr, performance.now()).done;
			const base = {
				mode: active() === "css" && mode() === "gl" ? "css" : mode(),
				frames,
				settled: settledNow,
				rung
			};
			if (active() !== "gl" || !gl) return {
				...base,
				samples: [],
				at: points.map(() => NaN)
			};
			draw(performance.now(), false);
			const all = [...grid.map((p) => ({
				x: p.x * size.w,
				y: p.y * size.h
			})), ...points];
			const ls = gl.readL(all);
			return {
				...base,
				samples: ls.slice(0, grid.length),
				at: ls.slice(grid.length)
			};
		},
		subscribe(fn) {
			listeners.add(fn);
			return () => {
				listeners.delete(fn);
			};
		}
	};
}
export { createField };
