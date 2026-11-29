import { getEnv } from "../stage/env";
import { createProgramCache, type Program } from "../stage/gl/programs";
import type { Box, Emitter } from "./source";

type Rgb = readonly [number, number, number];

export interface Paint {
  host: Box;
  radius: number;
  scale: number;
  emitters: readonly Emitter[];
  wash: Rgb;
  hot: Rgb;
  light: boolean;
  seed: number;
}

export interface Surface {
  paint(p: Paint): void;
  dispose(): void;
}

const maxPoints = 24;
const reachPx = 88;
const marginPx = 96;

const fragment = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uDev;
uniform float uDpr;
uniform vec4 uHost;
uniform float uRad;
uniform float uScale;
uniform vec4 uPts[${maxPoints}];
uniform int uN;
uniform vec3 uCol;
uniform vec3 uHot;
uniform float uLight;
uniform float uSeed;
out vec4 o;

float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uDev.y - gl_FragCoord.y) / uDpr;
  float d = box(p - (uHost.xy + uHost.zw * .5), uHost.zw * .5, uRad);
  float s = uScale;
  float line = exp(-(d + .5) * (d + .5) / .9);
  float reach = smoothstep(${reachPx.toFixed(1)} * s, ${(reachPx * 0.45).toFixed(1)} * s, d);
  float core = 0.;
  float inner = 0.;
  float bloom = 0.;
  for (int i = 0; i < ${maxPoints}; i++) {
    if (i >= uN) break;
    vec4 q = uPts[i];
    vec2 v = p - q.xy;
    float dd = dot(v, v);
    float a = exp(-dd / (q.w * q.w));
    float aw = exp(-dd / (q.w * q.w * 3.));
    core += q.z * a * line;
    inner += q.z * aw * (d < 0. ? exp(d / (8. * s)) : 0.);
    bloom += q.z * aw * (d >= 0. ? (exp(-d / (7. * s)) + .14 * exp(-d / (22. * s))) * reach : .35 * exp(d / (12. * s)));
  }
  float n = (hash(p * 1.7 + uSeed) + hash(p.yx * 2.3 + uSeed * 1.3) - 1.) / 255. * 1.5;
  if (uLight < .5) {
    vec3 c = uHot * core * 1.25 + uCol * (inner * .5 + bloom * .4);
    c = max(1. - exp(-c * 1.5) + n, 0.);
    o = vec4(c, max(c.r, max(c.g, c.b)));
  } else {
    float k = core * 1.05 + inner * .22 + bloom * .16 * (d >= 0. ? exp(-d / (9. * s)) * 2.2 : 1.);
    float al = clamp(1. - exp(-k * 1.25) + n, 0., 1.);
    vec3 c = mix(uCol, uHot, clamp(core * .9, 0., 1.));
    o = vec4(c * al, al);
  }
}
`;

interface Gl {
  gl: WebGL2RenderingContext;
  program: Program;
  vao: WebGLVertexArrayObject;
}

function glOf(canvas: HTMLCanvasElement): Gl | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  try {
    return { gl, program: createProgramCache(gl).get(fragment), vao: gl.createVertexArray() };
  } catch {
    return null;
  }
}

const buffer = new Float32Array(maxPoints * 4);

function drawGl(g: Gl, p: Paint, w: number, h: number, dpr: number, m: number): void {
  const { gl, program } = g;
  const u = (name: string): WebGLUniformLocation | null => program.uniform(name);
  gl.viewport(0, 0, w, h);
  gl.disable(gl.BLEND);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program.program);
  gl.bindVertexArray(g.vao);
  buffer.fill(0);
  const pts = [...p.emitters].sort((a, b) => b.i - a.i).slice(0, maxPoints);
  pts.forEach((e, i) => buffer.set([e.x - p.host.left + m, e.y - p.host.top + m, e.i, e.r], i * 4));
  gl.uniform2f(u("uDev"), w, h);
  gl.uniform1f(u("uDpr"), dpr);
  gl.uniform4f(u("uHost"), m, m, p.host.width, p.host.height);
  gl.uniform1f(u("uRad"), Math.min(p.radius, p.host.width / 2, p.host.height / 2));
  gl.uniform1f(u("uScale"), p.scale);
  gl.uniform4fv(u("uPts"), buffer);
  gl.uniform1i(u("uN"), pts.length);
  gl.uniform3fv(u("uCol"), p.wash);
  gl.uniform3fv(u("uHot"), p.hot);
  gl.uniform1f(u("uLight"), p.light ? 1 : 0);
  gl.uniform1f(u("uSeed"), p.seed);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

const rgba = (c: Rgb, a: number): string => `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)} / ${a.toFixed(3)})`;

function drawCss(ctx: CanvasRenderingContext2D, p: Paint, dpr: number, m: number): void {
  const r = Math.min(p.radius, p.host.width / 2, p.host.height / 2);
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.globalCompositeOperation = p.light ? "source-over" : "lighter";
  for (const e of p.emitters) {
    if (e.i < 0.01) continue;
    const x = e.x - p.host.left + m;
    const y = e.y - p.host.top + m;
    const g = ctx.createRadialGradient(x, y, 0, x, y, e.r * 1.6);
    g.addColorStop(0, rgba(p.hot, Math.min(1, e.i)));
    g.addColorStop(0.35, rgba(p.wash, Math.min(1, e.i * 0.45)));
    g.addColorStop(1, rgba(p.wash, 0));
    ctx.beginPath();
    ctx.roundRect(m, m, p.host.width, p.host.height, r);
    ctx.strokeStyle = g;
    ctx.shadowColor = rgba(p.wash, Math.min(1, e.i * 0.6));
    ctx.shadowBlur = 14 * p.scale * dpr;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

interface Target {
  el: HTMLCanvasElement;
  gl: Gl | null;
  ctx: CanvasRenderingContext2D | null;
}

function canvasIn(wrapper: HTMLElement): HTMLCanvasElement {
  const el = document.createElement("canvas");
  el.className = "k-light-emitter";
  el.setAttribute("aria-hidden", "true");
  wrapper.append(el);
  return el;
}

function targetIn(wrapper: HTMLElement, gl: boolean): Target {
  if (gl) {
    const el = canvasIn(wrapper);
    const g = glOf(el);
    if (g) return { el, gl: g, ctx: null };
    el.remove();
  }
  const el = canvasIn(wrapper);
  return { el, gl: null, ctx: el.getContext("2d") };
}

export function createSurface(wrapper: HTMLElement): Surface {
  let target = targetIn(wrapper, getEnv().mode === "gl");
  let size = "";
  const lost = (e: Event): void => {
    e.preventDefault();
    target.el.remove();
    target = targetIn(wrapper, false);
    size = "";
  };
  target.el.addEventListener("webglcontextlost", lost, { once: true });
  return {
    paint(p) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const m = marginPx * p.scale;
      const w = Math.max(1, Math.ceil((p.host.width + 2 * m) * dpr));
      const h = Math.max(1, Math.ceil((p.host.height + 2 * m) * dpr));
      const key = `${w}x${h}x${m}`;
      const { el, gl, ctx } = target;
      if (key !== size) {
        size = key;
        el.width = w;
        el.height = h;
        el.style.left = `${-m}px`;
        el.style.top = `${-m}px`;
        el.style.width = `${w / dpr}px`;
        el.style.height = `${h / dpr}px`;
      }
      if (gl) drawGl(gl, p, w, h, dpr, m);
      else if (ctx) {
        ctx.clearRect(0, 0, w, h);
        drawCss(ctx, p, dpr, m);
      }
    },
    dispose() {
      target.el.removeEventListener("webglcontextlost", lost);
      target.gl?.gl.getExtension("WEBGL_lose_context")?.loseContext();
      target.el.remove();
    },
  };
}
