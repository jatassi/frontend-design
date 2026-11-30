import { neutralPalette, type Palette } from "../palette/palette";
import type { Theme } from "../look";
import { createCssStage, type CssStage } from "./css-stage";
import { mixAt, settled, startTransition, stateAt, targetState, type Art, type FieldState, type Transition } from "./field-state";
import { createGlField, type GlField, type Sizes } from "./gl/renderer";
import type { Point, StageMode, StageProbe } from "./model";

export type Backend = "auto" | "gl" | "css";

export interface FieldLook {
  theme: Theme;
  reduceMotion: boolean;
  forceCss: boolean;
}

export interface Field {
  attach(canvas: HTMLCanvasElement | null, cssHost: HTMLElement | null): () => void;
  show(palette: Palette, art: Art | null): void;
  configure(look: FieldLook): void;
  renderNow(): void;
  mode(): StageMode;
  active(): "gl" | "css" | "none";
  probe(points?: readonly Point[] | undefined): StageProbe;
  subscribe(fn: () => void): () => void;
}

const grid: readonly Point[] = Array.from({ length: 25 }, (_, i) => ({ x: ((i % 5) + 0.5) / 5, y: (Math.floor(i / 5) + 0.5) / 5 }));
const window30 = 30;
const overLimit = 20;

export function createField(backend: Backend = "auto"): Field {
  let look: FieldLook = { theme: "dark", reduceMotion: false, forceCss: false };
  let palette: Palette = neutralPalette;
  let art: Art | null = null;
  let tr: Transition = settled(targetState({ palette, art }), 0);
  let drawn = false;
  let moving = false;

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
  let dirty = true;
  const listeners = new Set<() => void>();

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
    return { cssW: size.w, cssH: size.h, screenDpr: Math.min(dpr, rung === 1 ? 1.5 : 2) };
  };

  function cssSync(): void {
    if (active() !== "css" || !css) return;
    css.show(tr, performance.now(), look.theme);
    drawn = true;
  }

  function draw(now: number, counted = true): boolean {
    if (active() !== "gl" || !gl || size.w < 1) return false;
    const mix = mixAt(tr, now);
    if (!mix.done || moving) dirty = true;
    moving = !mix.done;
    gl.render({ mix, theme: look.theme }, dirty);
    dirty = false;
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
        dirty = true;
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
    const next: FieldState = targetState({ palette, art });
    tr = drawn ? startTransition(stateAt(tr, now), next, now, look.reduceMotion) : settled(next, now);
    dirty = true;
    schedule();
    cssSync();
  }

  function onVisibility(): void {
    if (document.visibilityState === "hidden") cancel();
    else {
      dirty = true;
      schedule();
    }
  }

  function resized(w: number, h: number): void {
    size = { w, h };
    gl?.resize(sizes());
    dirty = true;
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
              dirty = true;
              renderNow();
              notify();
            },
          })
        : null;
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
      const base = { mode: active() === "css" && mode() === "gl" ? ("css" as const) : mode(), frames, settled: settledNow, rung };
      if (active() !== "gl" || !gl) return { ...base, samples: [], at: points.map(() => Number.NaN) };
      draw(performance.now(), false);
      const all = [...grid.map((p) => ({ x: p.x * size.w, y: p.y * size.h })), ...points];
      const ls = gl.readL(all);
      return { ...base, samples: ls.slice(0, grid.length), at: ls.slice(grid.length) };
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
