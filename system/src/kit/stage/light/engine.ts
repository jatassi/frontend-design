import { ambient } from "../../ambient/react";
import { lchToLinear, type Rgb } from "../../palette/oklab";
import type { Oklch } from "../../palette/palette";
import { lightTint, type LightKind, type Theme } from "../../variant";
import { getStageConfig, subscribeStageConfig } from "../config";
import { getEnv, subscribeEnv } from "../env";
import { paletteMs, reducedMs } from "../field-state";
import { createProgramCache, type Program } from "../gl/programs";
import type { LightSpec } from "../model";
import { edges, kinds, lightFragment, maxPath, shapes } from "./shader";
import { begin, sample, toggle, type Run, type Sample } from "./timeline";

export interface Player {
  mode: "gl" | "css";
  toggle(on: boolean): void;
  update(spec: LightSpec): void;
  stop(): void;
  playing(): boolean;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Hues {
  from: Rgb[];
  to: Rgb[];
  at: number;
  ms: number;
}

interface Entry {
  host: HTMLElement;
  spec: LightSpec;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  run: Run;
  t: number;
  w: number;
  h: number;
  radius: number;
  rtl: boolean;
  region: Rect;
  dev: { w: number; h: number };
  scale: number;
  visible: boolean;
  drawnAt: number;
  wasStill: boolean;
  dirty: boolean;
  hues: Hues;
  ro: ResizeObserver;
  io: IntersectionObserver | null;
}

const margin = 32;
const reach = 72;
const maxScale = 1.5;
const phoneMs = 1000 / 30 - 4;

export const lightTheme = (): Theme => getStageConfig().theme;

export function tintOf(kind: LightKind): readonly Oklch[] {
  const { colour, theme } = getStageConfig();
  return lightTint(kind, colour, ambient().scene().palette, theme);
}

interface Gains {
  core: number;
  inner: number;
  bloom: number;
  wash: number;
}

const gains: Record<Theme, Record<LightKind, Gains>> = {
  dark: {
    precious: { core: 0.95, inner: 0.3, bloom: 0.26, wash: 0.16 },
    alive: { core: 0.24, inner: 0.34, bloom: 0.26, wash: 0 },
    dangerous: { core: 0.95, inner: 0.3, bloom: 0.3, wash: 0 },
  },
  light: {
    precious: { core: 0.9, inner: 0.24, bloom: 0.22, wash: 0.1 },
    alive: { core: 0.45, inner: 0.16, bloom: 0.12, wash: 0 },
    dangerous: { core: 0.9, inner: 0.36, bloom: 0.26, wash: 0 },
  },
};

function regionOf(spec: LightSpec, w: number, h: number, rtl: boolean): Rect {
  if (spec.shape === "beam") {
    const xs = spec.path.map((p) => p.x);
    const ys = spec.path.map((p) => p.y);
    const x = Math.min(...xs) - margin;
    const y = Math.min(...ys) - margin;
    return { x, y, w: Math.max(...xs) + margin - x, h: Math.max(...ys) + margin - y };
  }
  if (spec.shape === "edge") {
    const side = edgeOf(spec, rtl);
    const deep = (n: number): number => Math.min(n, reach);
    if (side === "top") return { x: -margin, y: -margin, w: w + margin * 2, h: margin + deep(h) };
    if (side === "bottom") return { x: -margin, y: h - deep(h), w: w + margin * 2, h: margin + deep(h) };
    if (side === "left") return { x: -margin, y: -margin, w: margin + deep(w), h: h + margin * 2 };
    return { x: w - deep(w), y: -margin, w: margin + deep(w), h: h + margin * 2 };
  }
  return { x: -margin, y: -margin, w: w + margin * 2, h: h + margin * 2 };
}

function edgeOf(spec: Extract<LightSpec, { kind: "alive" }>, rtl: boolean): keyof typeof edges {
  const e = spec.edge ?? "top";
  if (e === "start") return rtl ? "right" : "left";
  return e;
}

export function radiusOf(host: HTMLElement, w: number, h: number): number {
  const read = (el: Element): number => Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  const own = read(host);
  const r = own > 0 || !host.firstElementChild ? own : read(host.firstElementChild);
  return Math.min(r, w / 2, h / 2);
}

const pad3 = (list: readonly Rgb[]): Rgb[] => [0, 1, 2].map((i) => list[i % list.length] ?? [1, 1, 1]);

function huesNow(h: Hues, now: number): Rgb[] {
  const k = h.ms <= 0 ? 1 : Math.min(1, Math.max(0, (now - h.at) / h.ms));
  return h.to.map((to, i) => {
    const from = h.from[i] ?? to;
    return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
  });
}

function createEngine() {
  const entries = new Set<Entry>();
  const modeListeners = new Set<() => void>();
  let canvas: HTMLCanvasElement | null = null;
  let gl: WebGL2RenderingContext | null = null;
  let program: Program | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let failed = false;
  let lost = false;
  let raf = 0;
  let last = 0;
  let watching = false;

  function build(): boolean {
    if (!gl) return false;
    program = createProgramCache(gl).get(lightFragment);
    vao = gl.createVertexArray();
    return true;
  }

  function context(): boolean {
    if (gl) return !lost;
    if (failed) return false;
    canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!gl) {
      failed = true;
      canvas = null;
      return false;
    }
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      lost = true;
      program = null;
      vao = null;
      for (const entry of [...entries]) remove(entry);
      for (const fn of modeListeners) fn();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      lost = false;
      build();
      for (const fn of modeListeners) fn();
    });
    try {
      return build();
    } catch {
      failed = true;
      gl = null;
      canvas = null;
      return false;
    }
  }

  function watch(): void {
    if (watching) return;
    watching = true;
    const retint = (): void => {
      const now = performance.now();
      const ms = getEnv().reduceMotion ? reducedMs : paletteMs;
      for (const e of entries) {
        const to = pad3(tintOf(e.spec.kind).map(lchToLinear));
        e.hues = { from: huesNow(e.hues, now), to, at: now, ms };
        e.dirty = true;
      }
      schedule();
    };
    ambient().subscribe(retint);
    subscribeStageConfig(retint);
    subscribeEnv(() => {
      for (const fn of modeListeners) fn();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      } else schedule();
    });
  }

  function schedule(): void {
    if (raf || document.visibilityState === "hidden" || entries.size === 0) return;
    raf = requestAnimationFrame(frame);
  }

  function place(e: Entry): void {
    e.region = regionOf(e.spec, e.w, e.h, e.rtl);
    e.scale = Math.min(window.devicePixelRatio || 1, maxScale);
    const w = Math.max(1, Math.ceil(e.region.w * e.scale));
    const h = Math.max(1, Math.ceil(e.region.h * e.scale));
    e.dev = { w, h };
    if (e.canvas.width !== w) e.canvas.width = w;
    if (e.canvas.height !== h) e.canvas.height = h;
    const s = e.canvas.style;
    s.left = `${e.region.x}px`;
    s.top = `${e.region.y}px`;
    s.width = `${w / e.scale}px`;
    s.height = `${h / e.scale}px`;
    e.dirty = true;
  }

  function remove(e: Entry): void {
    entries.delete(e);
    e.ro.disconnect();
    e.io?.disconnect();
    e.canvas.remove();
  }

  function draw(e: Entry, s: Sample, now: number): void {
    if (!gl || !canvas || !program || lost) return;
    const { w, h } = e.dev;
    if (canvas.width < w) canvas.width = w;
    if (canvas.height < h) canvas.height = h;
    const theme = lightTheme();
    const g = gains[theme][e.spec.kind];
    const u = (name: string): WebGLUniformLocation | null => program?.uniform(name) ?? null;
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program.program);
    gl.bindVertexArray(vao);
    gl.uniform2f(u("uOrigin"), e.region.x, e.region.y);
    gl.uniform2f(u("uDev"), w, h);
    gl.uniform1f(u("uScale"), e.scale);
    gl.uniform2f(u("uSize"), e.w, e.h);
    const r = e.radius;
    gl.uniform1f(u("uRadius"), r);
    gl.uniform1f(u("uPerim"), 2 * Math.max(e.w - 2 * r, 0) + 2 * Math.max(e.h - 2 * r, 0) + 2 * Math.PI * r);
    gl.uniform1i(u("uKind"), kinds[e.spec.kind]);
    gl.uniform1i(u("uShape"), shapes[e.spec.shape]);
    gl.uniform1i(u("uEdge"), e.spec.kind === "alive" ? edges[edgeOf(e.spec, e.rtl)] : 0);
    if (e.spec.shape === "beam") {
      const pts = e.spec.path.slice(0, maxPath);
      const flat = new Float32Array(maxPath * 2);
      let len = 0;
      pts.forEach((p, i) => {
        flat[i * 2] = p.x;
        flat[i * 2 + 1] = p.y;
        const prev = pts[i - 1];
        if (prev) len += Math.hypot(p.x - prev.x, p.y - prev.y);
      });
      gl.uniform2fv(u("uPath"), flat);
      gl.uniform1i(u("uPathN"), pts.length);
      gl.uniform1f(u("uPathLen"), len);
    }
    const hues = huesNow(e.hues, now);
    gl.uniform3fv(u("uHue"), new Float32Array(hues.flatMap((c) => [c[0], c[1], c[2]])));
    gl.uniform1i(u("uHueN"), Math.min(3, tintOf(e.spec.kind).length));
    gl.uniform4f(u("uGain"), g.core, g.inner, g.bloom, g.wash);
    gl.uniform1f(u("uBloom"), theme === "dark" ? 9 : 4.5);
    gl.uniform1f(u("uWhite"), theme === "dark" ? (e.spec.kind === "dangerous" ? 0.12 : 0.5) : 0);
    gl.uniform1f(u("uLevel"), s.level);
    gl.uniform1f(u("uRim"), s.rim);
    gl.uniform1f(u("uArc"), s.arc);
    gl.uniform1f(u("uHead"), s.head);
    gl.uniform1f(u("uWash"), s.wash);
    gl.uniform1f(u("uWashAt"), s.washAt);
    gl.uniform1f(u("uBreathe"), s.breathe);
    gl.uniform1f(u("uDrift"), s.drift);
    gl.uniform1f(u("uExtent"), s.extent);
    gl.uniform1f(u("uPulse"), s.pulse);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    e.ctx.clearRect(0, 0, w, h);
    e.ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
  }

  function frame(now: number): void {
    raf = 0;
    const dt = last ? now - last : 0;
    last = now;
    const phone = getEnv().device === "phone";
    let again = false;
    for (const e of [...entries]) {
      if (!e.visible) continue;
      e.t += dt;
      const s = sample(e.run, e.t);
      if (!s) {
        remove(e);
        continue;
      }
      const tinting = now < e.hues.at + e.hues.ms;
      const throttled = phone && e.spec.kind !== "precious" && now - e.drawnAt < phoneMs;
      const need = e.dirty || tinting || !s.still || !e.wasStill;
      if (need && (!throttled || e.dirty)) {
        draw(e, s, now);
        e.drawnAt = now;
        e.dirty = false;
        e.wasStill = s.still;
      }
      if (e.dirty || tinting || !s.still || !e.wasStill) again = true;
    }
    if (again) schedule();
    else last = 0;
  }

  function play(host: HTMLElement, spec: LightSpec, reduced: boolean): Player | null {
    watch();
    if (!context()) return null;
    const el = document.createElement("canvas");
    el.className = "k-light-canvas";
    el.setAttribute("aria-hidden", "true");
    el.dataset.kind = spec.kind;
    const ctx = el.getContext("2d");
    if (!ctx) return null;
    const w = host.offsetWidth;
    const h = host.offsetHeight;
    const to = pad3(tintOf(spec.kind).map(lchToLinear));
    const e: Entry = {
      host,
      spec,
      canvas: el,
      ctx,
      run: begin(spec.kind, 0, reduced),
      t: 0,
      w,
      h,
      radius: radiusOf(host, w, h),
      rtl: getComputedStyle(host).direction === "rtl",
      region: { x: 0, y: 0, w: 0, h: 0 },
      dev: { w: 1, h: 1 },
      scale: 1,
      visible: true,
      drawnAt: 0,
      wasStill: false,
      dirty: true,
      hues: { from: to, to, at: 0, ms: 0 },
      ro: new ResizeObserver(() => {
        const nw = host.offsetWidth;
        const nh = host.offsetHeight;
        if (nw === e.w && nh === e.h) return;
        e.w = nw;
        e.h = nh;
        e.radius = radiusOf(host, nw, nh);
        place(e);
        schedule();
      }),
      io: null,
    };
    if (spec.kind === "dangerous") {
      e.io = new IntersectionObserver((list) => {
        const seen = list[list.length - 1]?.isIntersecting ?? true;
        if (seen === e.visible) return;
        e.visible = seen;
        e.dirty = true;
        schedule();
      });
      e.io.observe(host);
    }
    place(e);
    host.append(el);
    e.ro.observe(host);
    entries.add(e);
    schedule();
    return {
      mode: "gl",
      toggle(on) {
        if (!entries.has(e)) return;
        e.run = toggle(e.run, on, e.t);
        e.wasStill = false;
        schedule();
      },
      update(next) {
        e.spec = next;
        place(e);
        schedule();
      },
      stop() {
        if (entries.has(e)) remove(e);
      },
      playing: () => entries.has(e),
    };
  }

  return {
    play,
    available: (): boolean => getEnv().mode === "gl" && context(),
    onMode(fn: () => void): () => void {
      modeListeners.add(fn);
      watch();
      return () => modeListeners.delete(fn);
    },
    active: (): number => entries.size,
  };
}

let engine: ReturnType<typeof createEngine> | null = null;

export function lightEngine(): ReturnType<typeof createEngine> {
  engine ??= createEngine();
  return engine;
}
