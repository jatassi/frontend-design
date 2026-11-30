import type { Theme } from "../../look";
import { linearToLab, toLinear } from "../../palette/oklab";
import { artAspect, artHeight, artWidth, cover, fieldGains, stain, type FieldMix } from "../field-state";
import { boundFor, fieldChroma, fitChroma, surfaceTones } from "../tone";
import { createContext, createTarget, createTexture, deleteTarget, type GlContext, type Target } from "./context";
import { ambientFragment, maxGlows, screenFragment } from "./glsl/passes";
import { createProgramCache, type Program, type ProgramCache } from "./programs";

export interface Sizes {
  cssW: number;
  cssH: number;
  screenDpr: number;
}

export interface FieldInput {
  mix: FieldMix;
  theme: Theme;
}

export interface GlField {
  resize(sizes: Sizes): void;
  render(input: FieldInput, ambient: boolean): void;
  readL(points: readonly { x: number; y: number }[]): number[];
  destroy(): void;
}

interface Gpu {
  ctx: GlContext;
  programs: ProgramCache;
  vao: WebGLVertexArrayObject;
  artA: { tex: WebGLTexture; src: Float32Array | null };
  artB: { tex: WebGLTexture; src: Float32Array | null };
  ambient: Target | null;
}

interface GlFieldEvents {
  lost(): void;
  restored(): void;
}

export function createGlField(canvas: HTMLCanvasElement, events: GlFieldEvents): GlField | null {
  const first = createContext(canvas);
  if (!first) return null;
  let gpu: Gpu | null = null;
  let sizes: Sizes | null = null;
  const floatTargets = first.floatTargets;

  function uploadArt(ctx: GlContext, tex: WebGLTexture, src: Float32Array | null): void {
    const { gl } = ctx;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, artWidth, artHeight, 0, gl.RGBA, gl.FLOAT, src ?? new Float32Array(artWidth * artHeight * 4));
  }

  function build(ctx: GlContext): Gpu {
    const { gl } = ctx;
    const a = createTexture(gl);
    const b = createTexture(gl);
    uploadArt(ctx, a, null);
    uploadArt(ctx, b, null);
    return { ctx, programs: createProgramCache(gl), vao: gl.createVertexArray(), artA: { tex: a, src: null }, artB: { tex: b, src: null }, ambient: null };
  }

  function ambientTarget(g: Gpu, s: Sizes): Target {
    const scale = Math.min(1, 384 / Math.max(s.cssW / 4, s.cssH / 4));
    const w = Math.max(1, Math.round((s.cssW / 4) * scale));
    const h = Math.max(1, Math.round((s.cssH / 4) * scale));
    return createTarget(g.ctx, w, h);
  }

  function dropTarget(g: Gpu): void {
    if (g.ambient) deleteTarget(g.ctx.gl, g.ambient);
    g.ambient = null;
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

  function ambientPass(g: Gpu, target: Target, input: FieldInput, s: Sizes): void {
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
    gl.uniform1f(p.uniform("uArtGain"), gain.art);
    gl.uniform4fv(p.uniform("uCover"), cover(s.cssW, s.cssH, artAspect));
    const m = Math.max(s.cssW, s.cssH);
    gl.uniform2f(p.uniform("uAspect"), s.cssW / m, s.cssH / m);
    const glow = new Float32Array(maxGlows * 4);
    const rgb = new Float32Array(maxGlows * 3);
    input.mix.glows.slice(0, maxGlows).forEach((g0, i) => {
      const c = fitChroma(g0.l, g0.a, g0.b);
      glow.set([g0.x, g0.y, g0.r, g0.k], i * 4);
      rgb.set([c[0] * gain.glow, c[1] * gain.glow, c[2] * gain.glow], i * 3);
    });
    gl.uniform4fv(p.uniform("uGlow"), glow);
    gl.uniform3fv(p.uniform("uGlowRgb"), rgb);
    const y = surfaceTones[input.theme].ground ** 3;
    gl.uniform3f(p.uniform("uGround"), y, y, y);
    gl.uniform1i(p.uniform("uLight"), input.theme === "light" ? 1 : 0);
    gl.uniform3f(p.uniform("uStain"), stain.soft, stain.hue, stain.dim);
    draw(g, target);
  }

  function screenPass(g: Gpu, target: Target, theme: Theme): void {
    const { gl } = g.ctx;
    const p = g.programs.get(screenFragment(floatTargets));
    gl.useProgram(p.program);
    bindTexture(gl, p, 0, "uAmbient", target.tex);
    gl.uniform1f(p.uniform("uGroundAt"), boundFor(theme).at);
    gl.uniform1i(p.uniform("uFloor"), theme === "light" ? 1 : 0);
    gl.uniform1f(p.uniform("uCap"), fieldChroma[theme]);
    draw(g, null);
  }

  return {
    resize(next) {
      const changed = !sizes || next.cssW !== sizes.cssW || next.cssH !== sizes.cssH || next.screenDpr !== sizes.screenDpr;
      sizes = next;
      applyCanvasSize(next);
      if (changed && gpu) dropTarget(gpu);
    },
    render(input, ambient) {
      const g = gpu;
      const s = sizes;
      if (!g || !s || g.ctx.gl.isContextLost()) return;
      const fresh = !g.ambient;
      const target = (g.ambient ??= ambientTarget(g, s));
      if (ambient || fresh) ambientPass(g, target, input, s);
      screenPass(g, target, input.theme);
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
    destroy() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gpu) dropTarget(gpu);
      gpu = null;
    },
  };
}

export const srgbBytesToL = (r: number, g: number, b: number): number => linearToLab(toLinear(r / 255), toLinear(g / 255), toLinear(b / 255)).l;
