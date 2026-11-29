import { neutralPalette, type Palette } from "../palette/palette";
import type { ColourReach, Theme } from "../variant";
import { createCssStage, type CssStage } from "./css-stage";
import { mixAt, settled, startTransition, stateAt, targetState, type Art, type FieldState, type Transition } from "./field-state";
import { createGlField, type PlaneSpec, type GlField, type Pyramid, type Regions, type ScreenLayer, type Sizes } from "./gl/renderer";
import type { Point, StageMode, StageProbe } from "./model";
import { boundFor } from "./tone";

export type Backend = "auto" | "gl" | "css";

export interface FieldLook {
  colour: ColourReach;
  theme: Theme;
  reduceMotion: boolean;
  phone: boolean;
  forceCss: boolean;
}

export interface Field {
  attach(canvas: HTMLCanvasElement | null, cssHost: HTMLElement | null): () => void;
  show(palette: Palette, art: Art | null): void;
  configure(look: FieldLook): void;
  setRegions(regions: Regions): void;
  setPlanes(planes: readonly PlaneSpec[]): void;
  addLayer(layer: ScreenLayer): () => void;
  pyramid(): Pyramid | null;
  invalidate(pass?: "ambient" | "scene" | "screen"): void;
  renderNow(): void;
  mode(): StageMode;
  active(): "gl" | "css" | "none";
  probe(points?: readonly Point[]): StageProbe;
  edges(): FieldEdges | null;
  subscribe(fn: () => void): () => void;
  subscribePlanes(fn: () => void): () => void;
}

export interface FieldEdges {
  top: string;
  bottom: string;
}

const hexOf = (rgb: readonly number[]): string => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

const grid: readonly Point[] = Array.from({ length: 25 }, (_, i) => ({ x: ((i % 5) + 0.5) / 5, y: (Math.floor(i / 5) + 0.5) / 5 }));
const window30 = 30;
const overLimit = 20;

export function createField(backend: Backend = "auto"): Field {
  let look: FieldLook = { colour: "ground", theme: "dark", reduceMotion: false, phone: false, forceCss: false };
  let palette: Palette = neutralPalette;
  let art: Art | null = null;
  let tr: Transition = settled(targetState({ palette, art, colour: look.colour }), 0);
  let drawn = false;
  let moving = false;
  let regions: Regions = { openStage: false, scrims: [] };
  let planes: readonly PlaneSpec[] = [];
  const layers = new Set<ScreenLayer>();

  let gl: GlField | null = null;
  let css: CssStage | null = null;
  let lost = false;
  let size = { w: 0, h: 0 };
  let rung: 0 | 1 = 0;
  let frames = 0;
  let raf = 0;
  let continuing = false;
  let lastT = 0;
  let interval = 1000 / 60;
  const overs: boolean[] = [];
  let dirty = { ambient: true, scene: true };
  const listeners = new Set<() => void>();
  const planeListeners = new Set<() => void>();

  const mode = (): StageMode => (!gl ? "css" : lost ? "lost" : "gl");
  const active = (): "gl" | "css" | "none" => {
    if (backend === "css") return css ? "css" : "none";
    if (gl && !lost && !(backend === "auto" && look.forceCss)) return "gl";
    return backend === "gl" ? "none" : css ? "css" : "none";
  };
  const notify = (): void => {
    for (const fn of listeners) fn();
  };

  const sizes = (): Sizes => {
    const dpr = window.devicePixelRatio || 1;
    return { cssW: size.w, cssH: size.h, screenDpr: Math.min(dpr, rung === 1 ? 1.5 : 2), sceneScale: look.phone ? 0.5 : 0.5 * Math.min(dpr, 2) };
  };

  function cssSync(): void {
    if (active() !== "css" || !css) return;
    css.show(tr, performance.now(), { theme: look.theme, bound: boundFor(look.theme, "ground") });
    drawn = true;
  }

  function draw(now: number, counted = true): boolean {
    if (active() !== "gl" || !gl || size.w < 1) return false;
    const mix = mixAt(tr, now);
    if (!mix.done || moving) dirty.ambient = true;
    moving = !mix.done;
    gl.render(
      {
        mix,
        theme: look.theme,
        regions,
        bounds: { ground: boundFor(look.theme, "ground").at, stage: boundFor(look.theme, "stage").at, art: boundFor(look.theme, "art").at, floor: look.theme === "light" },
      },
      dirty,
    );
    dirty = { ambient: false, scene: false };
    drawn = true;
    if (counted) frames++;
    return !mix.done;
  }

  function measure(t: number): void {
    if (continuing && rung === 0) {
      const delta = t - lastT;
      if (delta > 0) interval = Math.min(interval, Math.max(4, delta));
      overs.push(delta > interval * 1.5);
      if (overs.length > window30) overs.shift();
      if (overs.filter(Boolean).length >= overLimit) {
        rung = 1;
        gl?.resize(sizes());
        dirty = { ambient: true, scene: true };
      }
    }
    lastT = t;
  }

  function frame(t: number): void {
    raf = 0;
    measure(t);
    const animating = draw(performance.now());
    continuing = animating;
    if (animating) schedule();
  }

  function schedule(): void {
    if (raf || document.visibilityState === "hidden" || active() !== "gl") return;
    raf = requestAnimationFrame(frame);
  }

  function cancel(): void {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    continuing = false;
  }

  function renderNow(): void {
    cancel();
    if (draw(performance.now())) schedule();
  }

  function retarget(): void {
    const now = performance.now();
    const next: FieldState = targetState({ palette, art, colour: look.colour });
    tr = drawn ? startTransition(stateAt(tr, now), next, now, look.reduceMotion) : settled(next, now);
    dirty.ambient = true;
    schedule();
    cssSync();
  }

  function onVisibility(): void {
    if (document.visibilityState === "hidden") cancel();
    else {
      dirty = { ambient: true, scene: true };
      schedule();
    }
  }

  function resized(w: number, h: number): void {
    size = { w, h };
    gl?.resize(sizes());
    dirty = { ambient: true, scene: true };
    renderNow();
  }

  return {
    attach(canvas, cssHost) {
      gl = backend !== "css" && canvas
        ? createGlField(canvas, {
            lost() {
              lost = true;
              cancel();
              notify();
              cssSync();
            },
            restored() {
              lost = false;
              gl?.resize(sizes());
              dirty = { ambient: true, scene: true };
              renderNow();
              notify();
            },
          })
        : null;
      gl?.setPlanes(planes);
      const offLayers = gl ? [...layers].map((layer) => gl?.addLayer(layer)) : [];
      css = backend !== "gl" && cssHost ? createCssStage(cssHost) : null;
      const observed = canvas ?? cssHost;
      const ro = new ResizeObserver((entries) => {
        const r = entries[entries.length - 1]?.contentRect;
        if (r) resized(r.width, r.height);
      });
      if (observed) ro.observe(observed);
      const onDpr = (): void => resized(size.w, size.h);
      window.addEventListener("resize", onDpr);
      document.addEventListener("visibilitychange", onVisibility);
      notify();
      cssSync();
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", onDpr);
        document.removeEventListener("visibilitychange", onVisibility);
        cancel();
        for (const off of offLayers) off?.();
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
      if (prev.colour !== next.colour) retarget();
      if (prev.phone !== next.phone) gl?.resize(sizes());
      if (prev.theme !== next.theme || prev.phone !== next.phone || prev.forceCss !== next.forceCss) {
        dirty = { ambient: true, scene: true };
        if (active() === "gl") renderNow();
        else cancel();
        cssSync();
      }
      if (prev.forceCss !== next.forceCss) notify();
    },
    setRegions(next) {
      regions = next;
      schedule();
    },
    setPlanes(next) {
      planes = next;
      gl?.setPlanes(next);
      dirty.scene = true;
      schedule();
      for (const fn of planeListeners) fn();
    },
    addLayer(layer) {
      layers.add(layer);
      const off = gl?.addLayer(layer);
      schedule();
      return () => {
        layers.delete(layer);
        off?.();
      };
    },
    pyramid: () => gl?.pyramid() ?? null,
    invalidate(pass = "screen") {
      if (pass === "ambient") dirty.ambient = true;
      if (pass === "scene") dirty.scene = true;
      schedule();
    },
    renderNow,
    mode,
    active,
    probe(points = []) {
      const settledNow = raf === 0 && mixAt(tr, performance.now()).done;
      const base = { mode: active() === "css" && mode() === "gl" ? ("css" as const) : mode(), frames, settled: settledNow, rung };
      if (active() !== "gl" || !gl) return { ...base, samples: [], at: points.map(() => Number.NaN) };
      draw(performance.now(), false);
      const all = [...grid.map((p) => ({ x: p.x * size.w, y: p.y * size.h })), ...points];
      const ls = gl.readL(all);
      return { ...base, samples: ls.slice(0, grid.length), at: ls.slice(grid.length) };
    },
    edges() {
      if (active() !== "gl" || !gl || planes.length === 0 || size.w < 1) return null;
      draw(performance.now(), false);
      return { top: hexOf(gl.readRow(0.5)), bottom: hexOf(gl.readRow(size.h - 0.5)) };
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    subscribePlanes(fn) {
      planeListeners.add(fn);
      return () => {
        planeListeners.delete(fn);
      };
    },
  };
}
