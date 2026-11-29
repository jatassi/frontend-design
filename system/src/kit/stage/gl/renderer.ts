import { linearToLab, toLinear } from "../../palette/oklab";
import { artChroma, type Theme } from "../../variant";
import { artAspect, artHeight, artWidth, cover, fieldGains, stain, type FieldMix } from "../field-state";
import { fitChroma, surfaceTones } from "../tone";
import type { ArtSource } from "../art";
import { createContext, createTarget, createTexture, deleteTarget, type GlContext, type Target } from "./context";
import { prelude } from "./glsl/common";
import { ambientFragment, downFragment, maxGlows, maxPlanes, maxScrims, sceneFragment, screenFragment, upFragment } from "./glsl/passes";
import { createProgramCache, type Program, type ProgramCache } from "./programs";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TextBand {
  top: number;
  bottom: number;
  ramp: number;
}

export interface PlaneSpec {
  rect: Rect;
  source: ArtSource;
  radius: number;
  fade: number;
  text: TextBand | null;
}

export interface Regions {
  openStage: boolean;
  scrims: readonly Rect[];
}

export interface Sizes {
  cssW: number;
  cssH: number;
  screenDpr: number;
  sceneScale: number;
}

export interface FieldInput {
  mix: FieldMix;
  theme: Theme;
  regions: Regions;
  bounds: { ground: number; stage: number; art: number; floor: boolean };
}

export interface Passes {
  ambient: boolean;
  scene: boolean;
}

export interface Pyramid {
  scene: Target;
  levels: readonly [Target, Target, Target, Target];
}

export interface LayerFrame {
  gl: WebGL2RenderingContext;
  programs: ProgramCache;
  prelude: string;
  pyramid: Pyramid;
  css: { w: number; h: number };
  dpr: number;
  input: FieldInput;
  fullscreen(): void;
  bindPlanes(program: Program, unit: number): void;
}

export interface ScreenLayer {
  draw(frame: LayerFrame): void;
  restore?(): void;
}

export interface GlField {
  readonly floatTargets: boolean;
  live(): boolean;
  resize(sizes: Sizes): boolean;
  setPlanes(planes: readonly PlaneSpec[]): void;
  render(input: FieldInput, passes: Passes): void;
  readL(points: readonly { x: number; y: number }[]): number[];
  readRow(y: number): [number, number, number];
  pyramid(): Pyramid | null;
  addLayer(layer: ScreenLayer): () => void;
  destroy(): void;
}

interface Gpu {
  ctx: GlContext;
  programs: ProgramCache;
  vao: WebGLVertexArrayObject;
  zero: WebGLTexture;
  artA: { tex: WebGLTexture; src: Float32Array | null };
  artB: { tex: WebGLTexture; src: Float32Array | null };
  planes: { tex: WebGLTexture; src: ArtSource }[];
  targets: Targets | null;
}

interface Targets {
  ambient: Target;
  scene: Target;
  down: [Target, Target, Target, Target];
  temp4: Target;
  temp8: Target;
  levels: [Target, Target, Target, Target];
}

export interface GlFieldEvents {
  lost(): void;
  restored(): void;
}

export function createGlField(canvas: HTMLCanvasElement, events: GlFieldEvents): GlField | null {
  const first = createContext(canvas);
  if (!first) return null;
  let gpu: Gpu | null = null;
  let sizes: Sizes | null = null;
  let planes: readonly PlaneSpec[] = [];
  const layers = new Set<ScreenLayer>();
  const floatTargets = first.floatTargets;

  function uploadArt(ctx: GlContext, tex: WebGLTexture, src: Float32Array | null): void {
    const { gl } = ctx;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, artWidth, artHeight, 0, gl.RGBA, gl.FLOAT, src ?? new Float32Array(artWidth * artHeight * 4));
  }

  function build(ctx: GlContext): Gpu {
    const { gl } = ctx;
    const zero = createTexture(gl);
    uploadArt(ctx, zero, null);
    const a = createTexture(gl);
    const b = createTexture(gl);
    uploadArt(ctx, a, null);
    uploadArt(ctx, b, null);
    return { ctx, programs: createProgramCache(gl), vao: gl.createVertexArray(), zero, artA: { tex: a, src: null }, artB: { tex: b, src: null }, planes: [], targets: null };
  }

  function buildTargets(g: Gpu, s: Sizes): Targets {
    const amb = Math.min(1, 384 / Math.max(s.cssW / 4, s.cssH / 4));
    const aw = Math.max(1, Math.round((s.cssW / 4) * amb));
    const ah = Math.max(1, Math.round((s.cssH / 4) * amb));
    const sw = Math.max(2, Math.round(s.cssW * s.sceneScale));
    const sh = Math.max(2, Math.round(s.cssH * s.sceneScale));
    const at = (k: number): [number, number] => [Math.max(1, Math.ceil(sw / 2 ** k)), Math.max(1, Math.ceil(sh / 2 ** k))];
    const t = (wh: [number, number]): Target => createTarget(g.ctx, wh[0], wh[1]);
    const down: Targets["down"] = [t(at(1)), t(at(2)), t(at(3)), t(at(4))];
    return {
      ambient: t([aw, ah]),
      scene: t([sw, sh]),
      down,
      temp4: t(at(2)),
      temp8: t(at(3)),
      levels: [down[0], t(at(1)), t(at(1)), t(at(1))],
    };
  }

  function dropTargets(g: Gpu): void {
    const t = g.targets;
    if (!t) return;
    for (const x of [t.ambient, t.scene, ...t.down, t.temp4, t.temp8, t.levels[1], t.levels[2], t.levels[3]]) deleteTarget(g.ctx.gl, x);
    g.targets = null;
  }

  function ensureTargets(g: Gpu): Targets | null {
    if (!sizes) return null;
    g.targets ??= buildTargets(g, sizes);
    return g.targets;
  }

  gpu = build(first);

  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  function onLost(e: Event): void {
    e.preventDefault();
    gpu = null;
    events.lost();
  }

  function onRestored(): void {
    const ctx = createContext(canvas);
    if (!ctx) return;
    gpu = build(ctx);
    if (sizes) applyCanvasSize(sizes);
    for (const layer of layers) layer.restore?.();
    events.restored();
  }

  function applyCanvasSize(s: Sizes): void {
    const w = Math.max(1, Math.round(s.cssW * s.screenDpr));
    const h = Math.max(1, Math.round(s.cssH * s.screenDpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }

  function bindTexture(gl: WebGL2RenderingContext, p: Program, unit: number, name: string, tex: WebGLTexture): void {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(p.uniform(name), unit);
  }

  function draw(g: Gpu, target: Target | null): void {
    const { gl } = g.ctx;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
    gl.bindVertexArray(g.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function ambientPass(g: Gpu, t: Targets, input: FieldInput, s: Sizes): void {
    const { gl } = g.ctx;
    const p = g.programs.get(ambientFragment(floatTargets));
    gl.useProgram(p.program);
    if (g.artA.src !== input.mix.artA) {
      uploadArt(g.ctx, g.artA.tex, input.mix.artA);
      g.artA.src = input.mix.artA;
    }
    if (g.artB.src !== input.mix.artB) {
      uploadArt(g.ctx, g.artB.tex, input.mix.artB);
      g.artB.src = input.mix.artB;
    }
    bindTexture(gl, p, 0, "uArtA", g.artA.tex);
    bindTexture(gl, p, 1, "uArtB", g.artB.tex);
    gl.uniform1f(p.uniform("uMix"), input.mix.mix);
    const gain = fieldGains[input.theme];
    gl.uniform1f(p.uniform("uArtGain"), gain.art * input.mix.gain);
    gl.uniform4fv(p.uniform("uCover"), cover(s.cssW, s.cssH, artAspect));
    const m = Math.max(s.cssW, s.cssH);
    gl.uniform2f(p.uniform("uAspect"), s.cssW / m, s.cssH / m);
    const glow = new Float32Array(maxGlows * 4);
    const rgb = new Float32Array(maxGlows * 3);
    input.mix.glows.slice(0, maxGlows).forEach((g0, i) => {
      const c = fitChroma(g0.l, g0.a, g0.b);
      glow.set([g0.x, g0.y, g0.r, g0.k], i * 4);
      const k = gain.glow * input.mix.gain;
      rgb.set([c[0] * k, c[1] * k, c[2] * k], i * 3);
    });
    gl.uniform4fv(p.uniform("uGlow"), glow);
    gl.uniform3fv(p.uniform("uGlowRgb"), rgb);
    const y = surfaceTones[input.theme].ground ** 3;
    gl.uniform3f(p.uniform("uGround"), y, y, y);
    gl.uniform1i(p.uniform("uLight"), input.theme === "light" ? 1 : 0);
    gl.uniform3f(p.uniform("uStain"), stain.soft, stain.hue, stain.dim);
    draw(g, t.ambient);
  }

  function syncPlanes(g: Gpu): void {
    const { gl } = g.ctx;
    planes.slice(0, maxPlanes).forEach((plane, i) => {
      const slot = g.planes[i];
      if (slot && slot.src === plane.source) return;
      const tex = slot?.tex ?? createTexture(gl);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, plane.source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      g.planes[i] = { tex, src: plane.source };
    });
  }

  function bindPlanes(g: Gpu, p: Program, s: Sizes, unit: number): void {
    const { gl } = g.ctx;
    const used = planes.slice(0, maxPlanes);
    gl.uniform1i(p.uniform("uPlaneN"), used.length);
    const rects = new Float32Array(maxPlanes * 4);
    const covers = new Float32Array(maxPlanes * 4);
    const shapes = new Float32Array(maxPlanes * 4);
    const text = new Float32Array(maxPlanes * 4);
    used.forEach((plane, i) => {
      if (plane.text) text.set([plane.text.top, plane.text.bottom, 1, plane.text.ramp], i * 4);
      const src = plane.source instanceof HTMLImageElement ? { width: plane.source.naturalWidth, height: plane.source.naturalHeight } : plane.source;
      rects.set([plane.rect.x, plane.rect.y, plane.rect.w, plane.rect.h], i * 4);
      covers.set(planeCover(plane.rect.w, plane.rect.h, src.width / src.height, plane.text !== null), i * 4);
      shapes.set([plane.radius, 0, plane.fade, 0], i * 4);
    });
    gl.uniform4fv(p.uniform("uPlaneRect"), rects);
    gl.uniform4fv(p.uniform("uPlaneCover"), covers);
    gl.uniform4fv(p.uniform("uPlaneShape"), shapes);
    gl.uniform4fv(p.uniform("uPlaneText"), text);
    gl.uniform2f(p.uniform("uCss"), s.cssW, s.cssH);
    bindTexture(gl, p, unit, "uPlane0", g.planes[0]?.tex ?? g.zero);
    bindTexture(gl, p, unit + 1, "uPlane1", g.planes[1]?.tex ?? g.zero);
  }

  function scenePass(g: Gpu, t: Targets, s: Sizes): void {
    const { gl } = g.ctx;
    const p = g.programs.get(sceneFragment(floatTargets));
    gl.useProgram(p.program);
    bindTexture(gl, p, 0, "uAmbient", t.ambient.tex);
    syncPlanes(g);
    bindPlanes(g, p, s, 1);
    draw(g, t.scene);
  }

  function blurPass(g: Gpu, src: Target, dst: Target, down: boolean): void {
    const { gl } = g.ctx;
    const p = g.programs.get(down ? downFragment(floatTargets) : upFragment(floatTargets));
    gl.useProgram(p.program);
    bindTexture(gl, p, 0, "uSrc", src.tex);
    gl.uniform2f(p.uniform("uHalf"), 0.5 / src.w, 0.5 / src.h);
    draw(g, dst);
  }

  function pyramidPass(g: Gpu, t: Targets): void {
    blurPass(g, t.scene, t.down[0], true);
    blurPass(g, t.down[0], t.down[1], true);
    blurPass(g, t.down[1], t.down[2], true);
    blurPass(g, t.down[2], t.down[3], true);
    blurPass(g, t.down[1], t.levels[1], false);
    blurPass(g, t.down[2], t.temp4, false);
    blurPass(g, t.temp4, t.levels[2], false);
    blurPass(g, t.down[3], t.temp8, false);
    blurPass(g, t.temp8, t.temp4, false);
    blurPass(g, t.temp4, t.levels[3], false);
  }

  function screenPass(g: Gpu, t: Targets, input: FieldInput, s: Sizes): void {
    const { gl } = g.ctx;
    const p = g.programs.get(screenFragment(floatTargets));
    gl.useProgram(p.program);
    bindTexture(gl, p, 0, "uScene", t.scene.tex);
    bindTexture(gl, p, 1, "uBlur", t.levels[3].tex);
    bindPlanes(g, p, s, 2);
    gl.uniform1f(p.uniform("uArtAt"), input.bounds.art);
    gl.uniform1f(p.uniform("uArtCap"), artChroma);
    gl.uniform1f(p.uniform("uGroundAt"), input.bounds.ground);
    gl.uniform1f(p.uniform("uStageAt"), input.bounds.stage);
    gl.uniform1i(p.uniform("uFloor"), input.bounds.floor ? 1 : 0);
    gl.uniform1f(p.uniform("uCap"), input.theme === "dark" ? input.mix.chroma.dark : input.mix.chroma.light);
    gl.uniform1i(p.uniform("uOpen"), input.regions.openStage ? 1 : 0);
    const scrims = input.regions.scrims.slice(0, maxScrims);
    gl.uniform1i(p.uniform("uScrimN"), scrims.length);
    const data = new Float32Array(maxScrims * 4);
    scrims.forEach((r, i) => data.set([r.x, r.y, r.w, r.h], i * 4));
    gl.uniform4fv(p.uniform("uScrim"), data);
    draw(g, null);
  }

  let pyramidReady = false;

  return {
    floatTargets,
    live: () => gpu !== null,
    resize(next) {
      const changed = !sizes || next.cssW !== sizes.cssW || next.cssH !== sizes.cssH || next.screenDpr !== sizes.screenDpr || next.sceneScale !== sizes.sceneScale;
      sizes = next;
      applyCanvasSize(next);
      if (changed && gpu) {
        dropTargets(gpu);
        pyramidReady = false;
      }
      return changed;
    },
    setPlanes(next) {
      planes = next;
    },
    render(input, passes) {
      const g = gpu;
      const s = sizes;
      if (!g || !s || g.ctx.gl.isContextLost()) return;
      const fresh = !g.targets;
      const t = ensureTargets(g);
      if (!t) return;
      if (passes.ambient || fresh) ambientPass(g, t, input, s);
      if (passes.ambient || passes.scene || fresh || !pyramidReady) {
        scenePass(g, t, s);
        pyramidPass(g, t);
        pyramidReady = true;
      }
      screenPass(g, t, input, s);
      const frame: LayerFrame = {
        gl: g.ctx.gl,
        programs: g.programs,
        prelude: prelude(floatTargets),
        pyramid: { scene: t.scene, levels: t.levels },
        css: { w: s.cssW, h: s.cssH },
        dpr: s.screenDpr,
        input,
        fullscreen: () => draw(g, null),
        bindPlanes: (program, unit) => bindPlanes(g, program, s, unit),
      };
      for (const layer of layers) layer.draw(frame);
    },
    readL(points) {
      const g = gpu;
      const s = sizes;
      if (!g || !s) return points.map(() => Number.NaN);
      const { gl } = g.ctx;
      const w = canvas.width;
      const h = canvas.height;
      const px = new Uint8Array(w * h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return points.map(({ x, y }) => {
        const dx = Math.min(w - 1, Math.max(0, Math.floor(x * s.screenDpr)));
        const dy = Math.min(h - 1, Math.max(0, h - 1 - Math.floor(y * s.screenDpr)));
        const i = (dy * w + dx) * 4;
        return srgbBytesToL(px[i] ?? 0, px[i + 1] ?? 0, px[i + 2] ?? 0);
      });
    },
    readRow(y) {
      const g = gpu;
      const s = sizes;
      if (!g || !s) return [0, 0, 0];
      const { gl } = g.ctx;
      const w = canvas.width;
      const row = Math.min(canvas.height - 1, Math.max(0, canvas.height - 1 - Math.floor(y * s.screenDpr)));
      const px = new Uint8Array(w * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, row, w, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let r = 0;
      let gr = 0;
      let b = 0;
      for (let i = 0; i < w; i++) {
        r += px[i * 4] ?? 0;
        gr += px[i * 4 + 1] ?? 0;
        b += px[i * 4 + 2] ?? 0;
      }
      return [r / w, gr / w, b / w];
    },
    pyramid() {
      const t = gpu?.targets;
      return t && pyramidReady ? { scene: t.scene, levels: t.levels } : null;
    },
    addLayer(layer) {
      layers.add(layer);
      return () => {
        layers.delete(layer);
      };
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gpu) dropTargets(gpu);
      gpu = null;
    },
  };
}

export function planeCover(w: number, h: number, aspect: number, anchored: boolean): [number, number, number, number] {
  const c = cover(w, h, aspect);
  if (!anchored) return c;
  const sy = c[1];
  return [c[0], sy, c[2], Math.min(1 - sy, Math.max(0, 0.55 - 0.38 * sy))];
}

export const srgbBytesToL = (r: number, g: number, b: number): number => linearToLab(toLinear(r / 255), toLinear(g / 255), toLinear(b / 255)).l;

