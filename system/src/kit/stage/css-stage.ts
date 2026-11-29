import { toGamma } from "../palette/oklab";
import type { Theme } from "../variant";
import { artAspect, artHeight, artWidth, cover, fieldGains, stain, stateAt, type FieldState, type Transition } from "./field-state";
import { fitChroma, surfaceTones, toneMap, type Bound } from "./tone";

export interface CssLook {
  theme: Theme;
  bound: Bound;
}

export interface CssStage {
  show(tr: Transition, now: number, look: CssLook): void;
  destroy(): void;
}

const pad = 64;
const columns = 96;

function sampleArt(art: Float32Array | null, u: number, v: number, out: number[]): void {
  if (!art) {
    out[0] = out[1] = out[2] = 0;
    return;
  }
  const x = Math.min(artWidth - 1, Math.max(0, u * artWidth - 0.5));
  const y = Math.min(artHeight - 1, Math.max(0, v * artHeight - 0.5));
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(artWidth - 1, x0 + 1);
  const y1 = Math.min(artHeight - 1, y0 + 1);
  const fx = x - x0;
  const fy = y - y0;
  for (let c = 0; c < 3; c++) {
    const at = (xx: number, yy: number): number => art[(yy * artWidth + xx) * 4 + c] ?? 0;
    out[c] = (at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy;
  }
}

export function paintField(state: FieldState, look: CssLook, viewW: number, viewH: number, w: number, h: number, offset: number): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(new ArrayBuffer(w * h * 4));
  const fullW = viewW + offset * 2;
  const fullH = viewH + offset * 2;
  const [sx, sy, ox, oy] = cover(viewW, viewH, artAspect);
  const m = Math.max(viewW, viewH);
  const base = fieldGains[look.theme];
  const gain = { art: base.art * state.gain, glow: base.glow * state.gain };
  const ground = surfaceTones[look.theme].ground ** 3;
  const cap = look.theme === "dark" ? state.chroma.dark : state.chroma.light;
  const glows = state.glows
    .filter((g) => g.k > 0)
    .map((g) => {
      const rgb = fitChroma(g.l, g.a, g.b);
      return { cx: ((g.x - ox) / sx) * (viewW / m), cy: ((g.y - oy) / sy) * (viewH / m), r: g.r, rgb: rgb.map((c) => c * gain.glow * g.k) };
    });
  const art = [0, 0, 0];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const vx = (((i + 0.5) / w) * fullW - offset) / viewW;
      const vy = (((j + 0.5) / h) * fullH - offset) / viewH;
      sampleArt(state.art, vx * sx + ox, vy * sy + oy, art);
      const e = [(art[0] ?? 0) * gain.art, (art[1] ?? 0) * gain.art, (art[2] ?? 0) * gain.art];
      const px = vx * (viewW / m);
      const py = vy * (viewH / m);
      for (const g of glows) {
        const dx = (px - g.cx) / (g.r * 1.3);
        const dy = (py - g.cy) / g.r;
        const f = Math.exp(-0.5 * (dx * dx + dy * dy));
        for (let c = 0; c < 3; c++) e[c] = (e[c] ?? 0) + (g.rgb[c] ?? 0) * f;
      }
      const t = Math.min(1, Math.max(0, (vy - 0.4) / 0.6));
      const fall = 1 - 0.6 * t * t * (3 - 2 * t);
      let lin: [number, number, number];
      if (look.theme === "light") {
        const mx = Math.max(e[0] ?? 0, e[1] ?? 0, e[2] ?? 0);
        const wgt = (mx / (mx + stain.soft)) * fall;
        const tint = (c: number): number => ground * (1 + (c / Math.max(mx, 1e-5) - 1) * wgt * stain.hue) * (1 - stain.dim * wgt);
        lin = [tint(e[0] ?? 0), tint(e[1] ?? 0), tint(e[2] ?? 0)];
      } else {
        lin = [ground + (e[0] ?? 0) * fall, ground + (e[1] ?? 0) * fall, ground + (e[2] ?? 0) * fall];
      }
      const toned = toneMap(lin, look.bound, cap);
      const k = (j * w + i) * 4;
      out[k] = toGamma(toned[0]) * 255;
      out[k + 1] = toGamma(toned[1]) * 255;
      out[k + 2] = toGamma(toned[2]) * 255;
      out[k + 3] = 255;
    }
  return out;
}

export function createCssStage(host: HTMLElement): CssStage {
  const make = (): HTMLCanvasElement => {
    const c = document.createElement("canvas");
    c.className = "kit-css-layer";
    c.setAttribute("aria-hidden", "true");
    host.append(c);
    return c;
  };
  const bottom = make();
  const top = make();
  let last: { tr: Transition; look: CssLook } | null = null;
  let seen = { w: 0, h: 0 };
  const ro = new ResizeObserver((entries) => {
    const r = entries[entries.length - 1]?.contentRect;
    if (!r || (r.width === seen.w && r.height === seen.h)) return;
    seen = { w: r.width, h: r.height };
    if (!last) return;
    paint(top, last.tr.to, last.look);
    fade(0);
  });
  ro.observe(host);

  function paint(canvas: HTMLCanvasElement, state: FieldState, look: CssLook): void {
    const rect = host.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const offset = pad;
    const w = columns;
    const h = Math.max(1, Math.round((columns * (rect.height + offset * 2)) / (rect.width + offset * 2)));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.putImageData(new ImageData(paintField(state, look, rect.width, rect.height, w, h, offset), w, h), 0, 0);
  }

  function fade(ms: number): void {
    top.style.transition = "none";
    top.style.opacity = ms > 0 ? "0" : "1";
    if (ms <= 0) return;
    void top.offsetWidth;
    top.style.transition = `opacity ${Math.round(ms)}ms ease`;
    top.style.opacity = "1";
  }

  return {
    show(tr, now, look) {
      last = { tr, look };
      const remaining = tr.t0 + tr.duration - now;
      if (remaining > 16) paint(bottom, stateAt(tr, now), look);
      paint(top, tr.to, look);
      fade(remaining > 16 ? remaining : 0);
    },
    destroy() {
      ro.disconnect();
      bottom.remove();
      top.remove();
    },
  };
}
